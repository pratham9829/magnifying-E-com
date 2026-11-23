// Shared server-side validation (zod). Form actions return { error, fieldErrors }.
import { z } from "zod";

const phone = z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");
const email = z.string().trim().toLowerCase().email("Enter a valid email address");
const gstin = z.string().trim().toUpperCase().regex(/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "Enter a valid 15-character GSTIN");
const optional = (s) => s.optional().or(z.literal("").transform(() => undefined));

export const schemas = {
  register: z.object({
    name: z.string().trim().min(2, "Enter your name"),
    email,
    phone,
    password: z.string().min(8, "Use at least 8 characters"),
  }),
  login: z.object({ email, password: z.string().min(1, "Enter your password") }),
  reset: z.object({ token: z.string().min(20), password: z.string().min(8, "Use at least 8 characters") }),
  profile: z.object({ name: z.string().trim().min(2, "Enter your name"), phone, gstin: optional(gstin), businessName: optional(z.string().trim()) }),
  address: z.object({
    label: z.string().trim().min(1).default("Office"),
    name: z.string().trim().min(2, "Enter the contact name"),
    phone,
    line1: z.string().trim().min(4, "Enter the address"),
    line2: optional(z.string().trim()),
    city: z.string().trim().min(2, "Enter the city"),
    state: z.string().trim().min(2, "Enter the state"),
    pincode: z.string().trim().regex(/^\d{6}$/, "Enter a 6-digit PIN code"),
  }),
  dealer: z.object({
    name: z.string().trim().min(2, "Enter the contact name"),
    email,
    phone,
    password: optional(z.string().min(8, "Use at least 8 characters")),
    businessName: z.string().trim().min(2, "Enter the firm name"),
    gstin,
    businessType: z.string().trim().min(2, "Select a business type"),
    city: z.string().trim().min(2, "Enter the city"),
    dealerNote: optional(z.string().trim().max(1000)),
  }),
  quotation: z.object({
    name: z.string().trim().min(2, "Enter your name"),
    firm: optional(z.string().trim()),
    mobile: phone,
    email: optional(email),
    gstin: optional(gstin),
    city: z.string().trim().min(2, "Enter the delivery city"),
    timeline: optional(z.string().trim()),
    items: z.string().trim().min(3, "Add at least one item, or upload a list"),
  }),
  enquiry: z.object({
    name: z.string().trim().min(2, "Enter your name"),
    mobile: phone,
    email: optional(email),
    business: optional(z.string().trim()),
    topic: z.string().trim().min(2, "Choose a topic"),
    orderRef: optional(z.string().trim()),
    message: z.string().trim().min(5, "Tell us a little more"),
  }),
};

export function validate(schema, formData) {
  const raw = Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string"));
  const res = schema.safeParse(raw);
  if (res.success) return { data: res.data };
  const fieldErrors = {};
  for (const issue of res.error.issues) fieldErrors[issue.path[0]] ??= issue.message;
  return { error: "Please fix the highlighted fields.", fieldErrors, values: raw };
}

export const makeNumber = (prefix) => {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `${prefix}${ymd}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
};
