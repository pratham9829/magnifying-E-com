"use server";

// Every admin action re-checks the ADMIN role server-side (never trust the UI).
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma, parseJSON } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { addEvent, restock, bumpSales, orderEmail } from "@/lib/orders";
import { sendMail } from "@/lib/mail";
import { parseSpecsText } from "@/lib/specs";
import { ORDER_STATUSES, PAYMENT_STATUSES, QUOTE_STATUSES, TICKET_STATUSES } from "@/lib/pricing";
import { SITE } from "@/data/site";

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
const intOrNull = (v) => (v === "" || v == null ? null : Math.max(0, Math.round(Number(v))));

// ---------- Image upload ----------
async function storeImage(file) {
  if (!file || typeof file === "string" || !file.size) return null;
  if (file.size > 5 * 1024 * 1024) throw new Error("Each image must be under 5 MB.");
  if (!/^image\/(png|jpe?g|webp|avif)$/.test(file.type)) throw new Error("Upload PNG, JPG, WEBP or AVIF images.");
  const cloud = process.env.CLOUDINARY_CLOUD_NAME, preset = process.env.CLOUDINARY_UPLOAD_PRESET;
  if (cloud && preset) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", preset);
    fd.append("folder", "magnifying/products");
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || "Image upload failed");
    return data.secure_url;
  }
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const name = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

// ---------- Products ----------
const productSchema = z.object({
  name: z.string().trim().min(3, "Enter the product name"),
  slug: z.string().trim().optional(),
  sku: z.string().trim().min(2, "Enter the model / SKU"),
  hsn: z.string().trim().optional(),
  brandId: z.string().min(1, "Select a brand"),
  categoryId: z.string().min(1, "Select a category"),
  sub: z.string().trim().optional().default(""),
  summary: z.string().trim().max(400).optional().default(""),
  overview: z.string().trim().max(6000).optional().default(""),
  warranty: z.string().trim().max(200).optional().default(""),
  tags: z.string().trim().optional().default(""),
});

export async function saveProduct(_prev, formData) {
  await requireAdmin();
  const raw = Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string"));
  const res = productSchema.safeParse(raw);
  if (!res.success) {
    const fieldErrors = {};
    for (const i of res.error.issues) fieldErrors[i.path[0]] ??= i.message;
    return { error: "Please fix the highlighted fields.", fieldErrors, values: raw };
  }
  const d = res.data;
  const id = String(formData.get("id") || "");
  const slug = slugify(d.slug || d.name);
  const clash = await prisma.product.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) return { error: "Another product already uses this URL slug.", fieldErrors: { slug: "Slug in use" }, values: raw };

  let images = parseJSON(String(formData.get("existingImages") || "[]"));
  const removed = formData.getAll("removeImage").map(String);
  images = images.filter((i) => !removed.includes(i));
  try {
    for (const f of formData.getAll("images")) {
      const url = await storeImage(f);
      if (url) images.push(url);
    }
  } catch (e) {
    return { error: e.message, values: raw };
  }

  const data = {
    name: d.name, slug, sku: d.sku, hsn: d.hsn || null, brandId: d.brandId, categoryId: d.categoryId, sub: d.sub,
    price: intOrNull(formData.get("price")), dealerPrice: intOrNull(formData.get("dealerPrice")),
    mrp: intOrNull(formData.get("mrp")), wasPrice: intOrNull(formData.get("wasPrice")),
    stock: intOrNull(formData.get("stock")) ?? 0,
    summary: d.summary, overview: d.overview, warranty: d.warranty,
    tags: d.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean).join(","),
    specs: JSON.stringify(parseSpecsText(formData.get("specsText"))),
    features: JSON.stringify(String(formData.get("featuresText") || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
      const i = l.indexOf(" — ");
      return i > 0 ? { title: l.slice(0, i), text: l.slice(i + 3) } : { title: "", text: l };
    })),
    images: JSON.stringify(images),
    isActive: formData.get("isActive") === "on",
  };
  if (data.dealerPrice && data.price && data.dealerPrice > data.price) return { error: "Dealer price should not be higher than the public price.", fieldErrors: { dealerPrice: "Higher than public price" }, values: raw };

  const saved = id ? await prisma.product.update({ where: { id }, data }) : await prisma.product.create({ data });
  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/products/${saved.id}?created=1`);
  return { ok: true, message: "Product saved." };
}

export async function quickUpdateProduct(formData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.product.update({
    where: { id },
    data: { stock: intOrNull(formData.get("stock")) ?? 0, price: intOrNull(formData.get("price")), dealerPrice: intOrNull(formData.get("dealerPrice")) },
  });
  revalidatePath("/admin/products");
  revalidatePath("/", "layout");
}

export async function deleteProduct(formData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const used = await prisma.orderItem.count({ where: { productId: id } });
  if (used) await prisma.product.update({ where: { id }, data: { isActive: false } }); // keep order history intact
  else await prisma.product.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/admin/products?deleted=1");
}

// ---------- Categories & brands ----------
export async function saveCategory(formData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  if (name.length < 2) return;
  const data = {
    name,
    slug: slugify(String(formData.get("slug") || name)),
    blurb: String(formData.get("blurb") || "").trim(),
    icon: String(formData.get("icon") || "grid").trim(),
    subs: JSON.stringify(String(formData.get("subs") || "").split(",").map((s) => s.trim()).filter(Boolean)),
    sort: Number(formData.get("sort") || 0),
  };
  if (id) await prisma.category.update({ where: { id }, data });
  else await prisma.category.create({ data });
  revalidatePath("/", "layout");
}

export async function deleteCategory(formData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  if (await prisma.product.count({ where: { categoryId: id } })) return; // must be empty
  await prisma.category.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function saveBrand(formData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  if (name.length < 1) return;
  const data = { name, slug: slugify(name) };
  if (id) await prisma.brand.update({ where: { id }, data });
  else if (!(await prisma.brand.findUnique({ where: { slug: data.slug } }))) await prisma.brand.create({ data });
  revalidatePath("/", "layout");
}

export async function deleteBrand(formData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  if (await prisma.product.count({ where: { brandId: id } })) return;
  await prisma.brand.delete({ where: { id } });
  revalidatePath("/", "layout");
}

// ---------- Orders ----------
export async function updateOrder(_prev, formData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return { error: "Order not found." };
  const status = String(formData.get("status"));
  const paymentStatus = String(formData.get("paymentStatus"));
  if (!ORDER_STATUSES.includes(status) || !PAYMENT_STATUSES.includes(paymentStatus)) return { error: "Invalid status." };
  const note = String(formData.get("note") || "").trim().slice(0, 300);
  const eta = String(formData.get("estimatedDelivery") || "");
  await prisma.order.update({
    where: { id },
    data: {
      status, paymentStatus,
      courier: String(formData.get("courier") || "").trim() || null,
      trackingNumber: String(formData.get("trackingNumber") || "").trim() || null,
      estimatedDelivery: eta ? new Date(eta) : order.estimatedDelivery,
      cancelRequested: status === "CANCELLED" ? false : order.cancelRequested,
    },
  });
  if (status === "CANCELLED" && order.status !== "CANCELLED") await restock(id);
  if (paymentStatus === "PAID" && order.paymentStatus !== "PAID" && order.paymentMethod !== "COD") await bumpSales(id);
  if (status !== order.status || note || paymentStatus !== order.paymentStatus) {
    await addEvent(id, status, note || (paymentStatus !== order.paymentStatus ? `Payment status: ${paymentStatus.replace(/_/g, " ").toLowerCase()}` : null));
  }
  if (status !== order.status && formData.get("notify") === "on") {
    const fresh = await prisma.order.findUnique({ where: { id }, include: { items: true } });
    await orderEmail(fresh, `Order update: ${status.replace(/_/g, " ").toLowerCase()}`);
  }
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath(`/order/${order.number}`);
  return { ok: true, message: "Order updated." };
}

// ---------- Dealers & customers ----------
export async function reviewDealer(formData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const decision = String(formData.get("decision"));
  const note = String(formData.get("note") || "").trim().slice(0, 500) || null;
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role === "ADMIN") return;
  if (decision === "approve") {
    await prisma.user.update({ where: { id }, data: { role: "DEALER", dealerStatus: "APPROVED", dealerNote: note } });
    await sendMail({ to: user.email, subject: `Your ${SITE.name} dealer account is approved`, text: `Hi ${user.name},\n\nYour dealer account for ${user.businessName || "your business"} is approved. Sign in to see dealer pricing on every product and use bulk ordering from your dealer dashboard.\n\n— ${SITE.company}` });
  } else if (decision === "reject") {
    await prisma.user.update({ where: { id }, data: { role: "CUSTOMER", dealerStatus: "REJECTED", dealerNote: note } });
    await sendMail({ to: user.email, subject: `Update on your ${SITE.name} dealer application`, text: `Hi ${user.name},\n\nWe couldn't approve your dealer application at this time.${note ? `\nNote from the desk: ${note}` : ""}\nYou can update your details and re-apply, or contact the billing desk.\n\n— ${SITE.company}` });
  } else if (decision === "revoke") {
    await prisma.user.update({ where: { id }, data: { role: "CUSTOMER", dealerStatus: "NONE", dealerNote: note } });
  }
  revalidatePath("/admin/dealers");
  revalidatePath("/admin/customers");
}

// ---------- Quotations ----------
export async function respondQuotation(_prev, formData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  if (!QUOTE_STATUSES.includes(status)) return { error: "Invalid status." };
  const response = String(formData.get("response") || "").trim().slice(0, 8000) || null;
  const quotedAmount = intOrNull(formData.get("quotedAmount"));
  const q = await prisma.quotation.update({ where: { id }, data: { status, response, quotedAmount } });
  if (formData.get("notify") === "on" && q.email && response) {
    await sendMail({ to: q.email, subject: `Quotation ${q.number} from ${SITE.name}`, text: `Hi ${q.name},\n\n${response}\n\n${quotedAmount ? `Quoted total: ₹${quotedAmount.toLocaleString("en-IN")} + GST\n\n` : ""}Reply on WhatsApp or call ${SITE.counterPhone.label} to confirm.\n\n— ${SITE.company}` });
  }
  revalidatePath("/admin/quotations");
  return { ok: true, message: "Quotation updated." };
}

// ---------- Enquiries / tickets ----------
export async function updateEnquiry(formData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  if (!TICKET_STATUSES.includes(status)) return;
  const reply = String(formData.get("reply") || "").trim().slice(0, 4000) || null;
  const e = await prisma.enquiry.update({ where: { id }, data: { status, reply } });
  if (formData.get("notify") === "on" && e.email && reply) {
    await sendMail({ to: e.email, subject: `Re: ${e.number} — ${e.topic}`, text: `Hi ${e.name},\n\n${reply}\n\n— ${SITE.company}` });
  }
  revalidatePath("/admin/enquiries");
}

// ---------- Testimonials ----------
export async function saveTestimonial(formData) {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const quote = String(formData.get("quote") || "").trim();
  if (name.length < 2 || quote.length < 10) return;
  await prisma.testimonial.create({ data: { name, quote, company: String(formData.get("company") || "").trim() || null } });
  revalidatePath("/");
  revalidatePath("/admin/testimonials");
}

export async function toggleTestimonial(formData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  if (formData.get("delete")) await prisma.testimonial.delete({ where: { id } });
  else {
    const t = await prisma.testimonial.findUnique({ where: { id } });
    if (t) await prisma.testimonial.update({ where: { id }, data: { isActive: !t.isActive } });
  }
  revalidatePath("/");
  revalidatePath("/admin/testimonials");
}
