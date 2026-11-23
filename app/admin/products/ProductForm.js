"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Field, FormError, Submit } from "@/components/Form";
import { saveProduct } from "@/app/actions/admin";
import { IMG } from "@/data/site";

export default function ProductForm({ product, brands, categories, specsText, featuresText }) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const p = product || {};
  const images = p.images || [];
  const catSubs = Object.fromEntries(categories.map((c) => [c.id, c.subs]));

  return (
    <form action={action} className="form" noValidate>
      {p.id && <input type="hidden" name="id" value={p.id} />}
      <input type="hidden" name="existingImages" value={JSON.stringify(images)} />
      <FormError state={state} />
      {state?.ok && <div className="notice notice-ok">{state.message} <Link href={`/product/${p.slug}`} style={{ fontWeight: 700 }}>View on store →</Link></div>}

      <div className="two-col" style={{ gridTemplateColumns: "1.4fr 1fr" }}>
        <div className="panel form">
          <h2 style={{ fontSize: 17, margin: 0 }}>Basics</h2>
          <Field label="Product name" name="name" required state={state} defaultValue={p.name} />
          <div className="form-row">
            <Field label="Model / SKU" name="sku" required state={state} defaultValue={p.sku} />
            <Field label="HSN code" name="hsn" state={state} defaultValue={p.hsn || ""} />
          </div>
          <div className="form-row">
            <Field label="Brand" name="brandId" required state={state} defaultValue={p.brandId} options={brands.map((b) => ({ value: b.id, label: b.name }))} />
            <Field label="Category" name="categoryId" required state={state} defaultValue={p.categoryId} options={categories.map((c) => ({ value: c.id, label: c.name }))} />
          </div>
          <Field label="Sub-category" name="sub" state={state} defaultValue={p.sub} hint={`Suggestions: ${[...new Set(Object.values(catSubs).flat())].slice(0, 8).join(", ")}…`} />
          <Field label="URL slug" name="slug" state={state} defaultValue={p.slug} hint="Leave blank to generate from the name" />
          <Field label="Short summary" name="summary" type="textarea" rows={2} state={state} defaultValue={p.summary} hint="Shown under the title and in search results (max 400 chars)" maxLength={400} />
          <Field label="Description" name="overview" type="textarea" rows={6} state={state} defaultValue={p.overview} />
          <Field label="Key features" name="featuresText" type="textarea" rows={5} state={state} defaultValue={featuresText} hint="One per line. Optional heading: “Heading — description”." />
          <Field label="Specifications" name="specsText" type="textarea" rows={12} state={state} defaultValue={specsText}
            hint="Use [Group name] lines and “Key: Value” rows, e.g. [Processor] / Cores: 12. Use category-relevant keys (laptops: Processor, RAM, Storage, Display, Graphics, OS)." />
        </div>

        <div style={{ display: "grid", gap: 20, alignContent: "start" }}>
          <div className="panel form">
            <h2 style={{ fontSize: 17, margin: 0 }}>Pricing &amp; stock</h2>
            <div className="form-row">
              <Field label="Price ₹ (excl. GST)" name="price" type="number" state={state} defaultValue={p.price ?? ""} hint="Blank = price on request" />
              <Field label="Dealer price ₹" name="dealerPrice" type="number" state={state} defaultValue={p.dealerPrice ?? ""} hint="Only approved dealers see this" />
            </div>
            <div className="form-row">
              <Field label="MRP ₹" name="mrp" type="number" state={state} defaultValue={p.mrp ?? ""} />
              <Field label="Was price ₹ (deal)" name="wasPrice" type="number" state={state} defaultValue={p.wasPrice ?? ""} hint="Shows a discount" />
            </div>
            <Field label="Stock (units)" name="stock" type="number" state={state} defaultValue={p.stock ?? 0} />
            <Field label="Warranty" name="warranty" state={state} defaultValue={p.warranty} />
            <Field label="Tags" name="tags" state={state} defaultValue={p.tags} hint="Comma separated: featured, new, deal, fast" />
            <label className="check"><input type="checkbox" name="isActive" defaultChecked={p.isActive ?? true} /> Active (visible on the store)</label>
          </div>
          <div className="panel form">
            <h2 style={{ fontSize: 17, margin: 0 }}>Images</h2>
            {images.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                {images.map((src, i) => (
                  <label key={src} style={{ border: "1px solid var(--line)", borderRadius: 8, padding: 6, fontSize: 12, textAlign: "center", cursor: "pointer" }}>
                    <img src={IMG(src, 200)} alt="" style={{ height: 70, width: "100%", objectFit: "contain" }} />
                    {i === 0 && <div className="pill info" style={{ margin: "4px 0" }}>Main</div>}
                    <span style={{ display: "flex", gap: 4, justifyContent: "center" }}><input type="checkbox" name="removeImage" value={src} /> Remove</span>
                  </label>
                ))}
              </div>
            )}
            <label className="dropzone">
              <b>Upload images</b><div className="muted" style={{ fontSize: 12.5 }}>PNG / JPG / WEBP, max 5 MB each. Use official, high-resolution product photos.</div>
              <input type="file" name="images" accept="image/png,image/jpeg,image/webp,image/avif" multiple style={{ display: "block", margin: "8px auto 0" }} />
            </label>
          </div>
          <Submit pending={pending} className="btn btn-primary btn-block" pendingText="Saving…">{p.id ? "Save changes" : "Create product"}</Submit>
        </div>
      </div>
    </form>
  );
}
