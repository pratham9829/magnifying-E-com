"use client";

import { useActionState } from "react";
import { Field, FormError, Submit } from "@/components/Form";
import { updateProfile, changePassword } from "@/app/actions/auth";

export function ProfileForm({ user }) {
  const [state, action, pending] = useActionState(updateProfile, null);
  return (
    <form action={action} className="form" noValidate>
      <FormError state={state} />
      {state?.ok && <div className="notice notice-ok">{state.message}</div>}
      <div className="field"><label>Email</label><input value={user.email} disabled /></div>
      <Field label="Full name" name="name" required state={state} defaultValue={user.name} />
      <Field label="Mobile" name="phone" type="tel" required state={state} defaultValue={user.phone || ""} inputMode="numeric" maxLength={10} />
      <Field label="Business name" name="businessName" state={state} defaultValue={user.businessName || ""} />
      <Field label="GSTIN" name="gstin" state={state} defaultValue={user.gstin || ""} hint="Printed on your GST invoices" maxLength={15} />
      <Submit pending={pending}>Save profile</Submit>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, null);
  return (
    <form action={action} className="form" noValidate>
      <FormError state={state} />
      {state?.ok && <div className="notice notice-ok">{state.message}</div>}
      <Field label="Current password" name="current" type="password" required state={state} autoComplete="current-password" />
      <Field label="New password" name="password" type="password" required state={state} autoComplete="new-password" hint="At least 8 characters" />
      <Submit pending={pending}>Change password</Submit>
    </form>
  );
}
