"use client";

import { useActionState } from "react";
import { Field, FormError, Submit } from "@/components/Form";
import { applyDealer } from "@/app/actions/dealer";

const TYPES = ["Retail computer shop", "System integrator", "CCTV installer", "Corporate IT department", "School / hospital / institution", "E-commerce seller", "Other"];

export default function DealerForm({ user }) {
  const [state, action, pending] = useActionState(applyDealer, null);
  return (
    <form action={action} className="form" noValidate>
      <FormError state={state} />
      <div className="form-row">
        <Field label="Firm / business name" name="businessName" required state={state} defaultValue={user?.businessName} autoComplete="organization" />
        <Field label="GSTIN" name="gstin" required state={state} defaultValue={user?.gstin} maxLength={15} hint="15-character GST number — verified before approval" />
      </div>
      <div className="form-row">
        <Field label="Contact person" name="name" required state={state} defaultValue={user?.name} autoComplete="name" />
        <Field label="Mobile (WhatsApp)" name="phone" type="tel" required state={state} defaultValue={user?.phone} inputMode="numeric" maxLength={10} />
      </div>
      <div className="form-row">
        {user ? <div className="field"><label>Email</label><input value={user.email} disabled /></div>
          : <Field label="Email" name="email" type="email" required state={state} autoComplete="email" />}
        <Field label="City" name="city" required state={state} defaultValue={user?.city} autoComplete="address-level2" />
      </div>
      <div className={user ? "" : "form-row"}>
        <Field label="Business type" name="businessType" required options={TYPES} state={state} />
        {!user && <Field label="Create a password" name="password" type="password" required state={state} autoComplete="new-password" hint="At least 8 characters" />}
      </div>
      <Field label="Anything we should know?" name="dealerNote" type="textarea" rows={3} state={state} placeholder="Monthly volume, product lines you buy, existing distributor relationships…" />
      <Submit pending={pending} pendingText="Submitting…">Submit dealer application</Submit>
    </form>
  );
}
