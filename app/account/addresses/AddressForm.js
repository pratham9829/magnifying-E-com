"use client";

import { useActionState } from "react";
import { Field, FormError, Submit } from "@/components/Form";
import { saveAddress } from "@/app/actions/auth";

export const STATES = ["Rajasthan", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Lakshadweep", "Andaman and Nicobar Islands"];

export default function AddressForm({ address }) {
  const [state, action, pending] = useActionState(saveAddress, null);
  const a = address || {};
  return (
    <form action={action} className="form" noValidate key={state?.ok && !a.id ? "saved" : "f"}>
      {a.id && <input type="hidden" name="id" value={a.id} />}
      <FormError state={state} />
      {state?.ok && <div className="notice notice-ok">Address saved.</div>}
      <div className="form-row">
        <Field label="Label" name="label" options={["Office", "Home", "Warehouse", "Shop", "Other"]} state={state} defaultValue={a.label || "Office"} />
        <Field label="Contact name" name="name" required state={state} defaultValue={a.name} />
      </div>
      <div className="form-row">
        <Field label="Mobile" name="phone" type="tel" required state={state} defaultValue={a.phone} inputMode="numeric" maxLength={10} />
        <Field label="PIN code" name="pincode" required state={state} defaultValue={a.pincode} inputMode="numeric" maxLength={6} />
      </div>
      <Field label="Address line 1" name="line1" required state={state} defaultValue={a.line1} placeholder="Shop / building, street" />
      <Field label="Address line 2" name="line2" state={state} defaultValue={a.line2 || ""} placeholder="Area, landmark (optional)" />
      <div className="form-row">
        <Field label="City" name="city" required state={state} defaultValue={a.city} />
        <Field label="State" name="state" required options={STATES} state={state} defaultValue={a.state || "Rajasthan"} />
      </div>
      <label className="check"><input type="checkbox" name="isDefault" defaultChecked={a.isDefault} /> Make this my default address</label>
      <Submit pending={pending}>{a.id ? "Update address" : "Save address"}</Submit>
    </form>
  );
}
