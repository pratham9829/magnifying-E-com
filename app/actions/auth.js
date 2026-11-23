"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  createSession, destroySession, hashPassword, verifyPassword, getCurrentUser, requireUser,
  createResetToken, consumeResetToken, rateLimit,
} from "@/lib/auth";
import { schemas, validate } from "@/lib/validate";
import { sendMail, siteUrl } from "@/lib/mail";
import { SITE } from "@/data/site";

const ip = async () => (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
const safeNext = (n) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : null);
const homeFor = (u) => (u.role === "ADMIN" ? "/admin" : u.role === "DEALER" ? "/dealer" : "/account");

export async function register(_prev, formData) {
  const v = validate(schemas.register, formData);
  if (v.error) return v;
  if (!rateLimit(`reg:${await ip()}`, 6)) return { error: "Too many sign-ups from this network. Try again later.", values: v.values };
  const exists = await prisma.user.findUnique({ where: { email: v.data.email } });
  if (exists) return { error: "An account with this email already exists. Sign in instead.", fieldErrors: { email: "Already registered" }, values: v.values };
  const user = await prisma.user.create({
    data: { name: v.data.name, email: v.data.email, phone: v.data.phone, passwordHash: await hashPassword(v.data.password) },
  });
  await createSession(user.id);
  redirect(safeNext(formData.get("next")) || "/account");
}

export async function login(_prev, formData) {
  const v = validate(schemas.login, formData);
  if (v.error) return v;
  const key = `login:${await ip()}:${v.data.email}`;
  if (!rateLimit(key, 8)) return { error: "Too many attempts. Wait 10 minutes or reset your password.", values: { email: v.data.email } };
  const user = await prisma.user.findUnique({ where: { email: v.data.email } });
  if (!user || !(await verifyPassword(v.data.password, user.passwordHash))) {
    return { error: "Email or password is incorrect.", values: { email: v.data.email } };
  }
  await createSession(user.id);
  redirect(safeNext(formData.get("next")) || homeFor(user));
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function requestPasswordReset(_prev, formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email address.", fieldErrors: { email: "Enter a valid email" } };
  if (!rateLimit(`reset:${await ip()}`, 5)) return { error: "Too many requests. Try again later." };
  const user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    const token = await createResetToken(user.id);
    const link = `${siteUrl()}/reset-password?token=${token}`;
    await sendMail({
      to: email,
      subject: `Reset your ${SITE.name} password`,
      text: `Hi ${user.name},\n\nUse this link to set a new password (valid for 1 hour):\n${link}\n\nIf you didn't ask for this, you can ignore this email.\n\n— ${SITE.company}`,
    });
  }
  // Same response either way so emails can't be enumerated.
  return { ok: true };
}

export async function resetPassword(_prev, formData) {
  const v = validate(schemas.reset, formData);
  if (v.error) return v;
  if (formData.get("password") !== formData.get("confirm")) return { error: "Passwords do not match.", fieldErrors: { confirm: "Passwords do not match" } };
  const ok = await consumeResetToken(v.data.token, v.data.password);
  if (!ok) return { error: "This reset link is invalid or has expired. Request a new one." };
  return { ok: true };
}

export async function updateProfile(_prev, formData) {
  const user = await requireUser();
  const v = validate(schemas.profile, formData);
  if (v.error) return v;
  await prisma.user.update({ where: { id: user.id }, data: { name: v.data.name, phone: v.data.phone, gstin: v.data.gstin || null, businessName: v.data.businessName || null } });
  revalidatePath("/account", "layout");
  return { ok: true, message: "Profile updated." };
}

export async function changePassword(_prev, formData) {
  const user = await requireUser();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("password") || "");
  if (next.length < 8) return { error: "Use at least 8 characters.", fieldErrors: { password: "Use at least 8 characters" } };
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!(await verifyPassword(current, row.passwordHash))) return { error: "Current password is incorrect.", fieldErrors: { current: "Incorrect password" } };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  return { ok: true, message: "Password changed." };
}

export async function saveAddress(_prev, formData) {
  const user = await requireUser();
  const v = validate(schemas.address, formData);
  if (v.error) return v;
  const id = String(formData.get("id") || "");
  const makeDefault = formData.get("isDefault") === "on" || !(await prisma.address.count({ where: { userId: user.id } }));
  if (makeDefault) await prisma.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
  const data = { ...v.data, line2: v.data.line2 || null, isDefault: makeDefault };
  if (id) await prisma.address.updateMany({ where: { id, userId: user.id }, data });
  else await prisma.address.create({ data: { ...data, userId: user.id } });
  revalidatePath("/account/addresses");
  return { ok: true };
}

export async function deleteAddress(formData) {
  const user = await requireUser();
  await prisma.address.deleteMany({ where: { id: String(formData.get("id")), userId: user.id } });
  revalidatePath("/account/addresses");
}

export async function currentUserBasic() {
  const u = await getCurrentUser();
  return u ? { name: u.name, email: u.email, phone: u.phone, gstin: u.gstin, businessName: u.businessName } : null;
}
