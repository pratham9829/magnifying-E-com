"use client";

import { useActionState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { Field, FormError, Submit } from "@/components/Form";
import { submitQuotation } from "@/app/actions/public";

export default function QuotationForm({ prefill = "", user }) {
  const [state, action, pending] = useActionState(submitQuotation, null);

  if (state?.ok) {
    return (
      <div className="form">
        <div className="notice notice-ok">
          <strong>Quotation request {state.number} received</strong> ({state.lineCount} line{state.lineCount > 1 ? "s" : ""}). The desk replies with a GST quotation within 30 minutes during counter hours.
        </div>
        {state.signedIn ? <Link href="/account/quotations" className="btn btn-primary">Track in my quotations</Link> : <Link href="/register" className="btn btn-outline">Create an account to track quotations</Link>}
      </div>
    );
  }

  return (
    <form action={action} className="form" noValidate>
      <FormError state={state} />
      <div className="form-row">
        <Field label="Name" name="name" required state={state} defaultValue={user?.name} autoComplete="name" />
        <Field label="Firm / company" name="firm" state={state} defaultValue={user?.businessName} autoComplete="organization" />
      </div>
      <div className="form-row">
        <Field label="Mobile" name="mobile" type="tel" required state={state} defaultValue={user?.phone} inputMode="numeric" maxLength={10} />
        <Field label="Email" name="email" type="email" state={state} defaultValue={user?.email} hint="We email the quotation here" />
      </div>
      <div className="form-row-3">
        <Field label="GSTIN" name="gstin" state={state} defaultValue={user?.gstin} maxLength={15} />
        <Field label="Delivery city" name="city" required state={state} defaultValue={user?.city} />
        <Field label="Needed by" name="timeline" options={["Today", "This week", "Within 2 weeks", "Project — flexible"]} state={state} />
      </div>
      <Field label="Requirement list" name="items" type="textarea" rows={7} state={state} defaultValue={prefill}
        placeholder={"One item per line — e.g.\n10 x HP LaserJet Pro MFP M126nw Plus\n25 x SanDisk Ultra 64GB USB 3.0\n1 x Cat6 305 m drum"} hint="Type items here, upload a file below, or both." />
      <div className={`field${state?.fieldErrors?.file ? " invalid" : ""}`}>
        <label className="dropzone" htmlFor="rfq-file">
          <Icon name="upload" size={22} /> <b>Upload BOM (Excel .xlsx or .csv)</b>
          <div className="muted" style={{ fontSize: 13 }}>Columns like Item / Model and Quantity · max 2 MB</div>
          <input id="rfq-file" type="file" name="file" accept=".xlsx,.csv" style={{ display: "block", margin: "10px auto 0" }} />
        </label>
        {state?.fieldErrors?.file && <div className="err">{state.fieldErrors.file}</div>}
      </div>
      <Submit pending={pending} pendingText="Sending…">Request quotation</Submit>
    </form>
  );
}
