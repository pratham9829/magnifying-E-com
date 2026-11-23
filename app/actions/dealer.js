"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser, createSession, hashPassword, rateLimit } from "@/lib/auth";
import { schemas, validate } from "@/lib/validate";
import { sendMail } from "@/lib/mail";
import { SITE } from "@/data/site";

/** Dealer application. New visitors get an account (status PENDING); signed-in customers upgrade theirs. */
export async function applyDealer(_prev, formData) {
  const current = await getCurrentUser();
  if (current) formData.set("email", current.email);
  const v = validate(schemas.dealer, formData);
  if (v.error) return v;
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] || "local";
  if (!rateLimit(`dealer:${ip}`, 5)) return { error: "Too many applications from this network. Try again later.", values: v.values };
  const d = v.data;
  const business = { businessName: d.businessName, gstin: d.gstin, businessType: d.businessType, city: d.city, dealerNote: d.dealerNote || null, phone: d.phone, dealerStatus: "PENDING" };

  if (current) {
    if (current.role === "ADMIN") return { error: "Admins can’t apply as dealers." };
    await prisma.user.update({ where: { id: current.id }, data: business });
  } else {
    if (!d.password) return { error: "Choose a password for your dealer account.", fieldErrors: { password: "Required" }, values: v.values };
    const exists = await prisma.user.findUnique({ where: { email: d.email } });
    if (exists) return { error: "An account with this email exists. Sign in first, then apply from your account.", fieldErrors: { email: "Already registered — sign in first" }, values: v.values };
    const user = await prisma.user.create({ data: { email: d.email, name: d.name, passwordHash: await hashPassword(d.password), ...business } });
    await createSession(user.id);
  }
  await sendMail({
    to: d.email,
    subject: `Dealer application received — ${SITE.name}`,
    text: `Hi ${d.name},\n\nThanks for applying for a dealer account for ${d.businessName} (GSTIN ${d.gstin}). Our billing desk verifies applications within one working day. You'll get dealer pricing on the website as soon as you're approved.\n\n— ${SITE.company}`,
  });
  redirect("/dealer?applied=1");
}
