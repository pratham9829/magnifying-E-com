"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser, rateLimit } from "@/lib/auth";
import { schemas, validate, makeNumber } from "@/lib/validate";
import { parseRequirementFile } from "@/lib/bom";
import { sendMail, siteUrl } from "@/lib/mail";
import { SITE } from "@/data/site";

const ip = async () => (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

export async function subscribeNewsletter(_prev, formData) {
  const parsed = z.string().trim().toLowerCase().email().safeParse(formData.get("email"));
  if (!parsed.success) return { error: "Enter a valid email address." };
  if (!rateLimit(`nl:${await ip()}`, 10)) return { error: "Too many attempts. Try again later." };
  await prisma.newsletterSubscriber.upsert({ where: { email: parsed.data }, update: {}, create: { email: parsed.data } });
  return { ok: true };
}

/** Contact form, support ticket and RMA requests (type comes from a hidden field). */
export async function submitEnquiry(_prev, formData) {
  const type = ["CONTACT", "TICKET", "RMA"].includes(formData.get("type")) ? formData.get("type") : "CONTACT";
  const v = validate(schemas.enquiry, formData);
  if (v.error) return v;
  if (!rateLimit(`enq:${await ip()}`, 12)) return { error: "Too many requests. Please try again in a few minutes.", values: v.values };
  const user = await getCurrentUser();
  const number = makeNumber(type === "RMA" ? "RMA" : type === "TICKET" ? "TKT" : "ENQ");
  await prisma.enquiry.create({ data: { ...v.data, type, number, userId: user?.id || null } });
  if (v.data.email) {
    await sendMail({
      to: v.data.email,
      subject: `We received your request ${number}`,
      text: `Hi ${v.data.name},\n\nThanks for contacting ${SITE.name}. Your reference is ${number}.\nOur desk replies within working hours (${SITE.hours}).\n\nTopic: ${v.data.topic}\n\n— ${SITE.company}`,
    });
  }
  return { ok: true, number };
}

export async function submitQuotation(_prev, formData) {
  const file = formData.get("file");
  const parsedFile = await parseRequirementFile(file);
  if (parsedFile.error) return { error: parsedFile.error, fieldErrors: { file: parsedFile.error }, values: Object.fromEntries([...formData.entries()].filter(([, x]) => typeof x === "string")) };
  // merge typed items with uploaded lines
  const typed = String(formData.get("items") || "").trim();
  const merged = [typed, ...parsedFile.lines].filter(Boolean).join("\n");
  formData.set("items", merged);
  const v = validate(schemas.quotation, formData);
  if (v.error) return v;
  if (!rateLimit(`rfq:${await ip()}`, 10)) return { error: "Too many requests. Please try again in a few minutes.", values: v.values };
  const user = await getCurrentUser();
  const number = makeNumber("RFQ");
  await prisma.quotation.create({
    data: { ...v.data, number, userId: user?.id || null, fileName: typeof file === "object" && file?.size ? file.name : null },
  });
  const lineCount = merged.split("\n").filter(Boolean).length;
  if (v.data.email) {
    await sendMail({
      to: v.data.email,
      subject: `Quotation request ${number} received`,
      text: `Hi ${v.data.name},\n\nWe received your requirement list (${lineCount} line${lineCount > 1 ? "s" : ""}). The quotation desk will reply with a GST quotation within 30 minutes during counter hours.\n\nReference: ${number}\n${user ? `Track it in your account: ${siteUrl()}/account/quotations` : ""}\n\n— ${SITE.company}`,
    });
  }
  return { ok: true, number, lineCount, signedIn: !!user };
}
