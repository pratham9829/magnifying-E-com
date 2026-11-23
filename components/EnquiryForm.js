"use client";

// Contact / support ticket / RMA form — saved to the database, visible to admins.
import { useActionState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { Field, FormError, Submit } from "./Form";
import { submitEnquiry } from "@/app/actions/public";
import { waLink } from "@/data/site";

export default function EnquiryForm({ type = "CONTACT", topics, desk = "7073888300", defaults = {}, showOrderRef, submitLabel = "Send enquiry" }) {
  const [state, action, pending] = useActionState(submitEnquiry, null);

  if (state?.ok) {
    return (
      <div className="form">
        <div className="notice notice-ok">
          <strong>Received — reference {state.number}.</strong> The desk replies within working hours. Keep this number for follow-ups.
        </div>
        <a className="btn btn-wa" href={waLink(desk, `Hi, following up on ${state.number}.`)} target="_blank" rel="noopener">
          <Icon name="whatsapp" size={18} /> Follow up on WhatsApp
        </a>
        {type === "TICKET" && <Link className="btn btn-outline" href="/account/tickets">View my tickets</Link>}
      </div>
    );
  }

  return (
    <form action={action} className="form" noValidate>
      <input type="hidden" name="type" value={type} />
      <FormError state={state} />
      <div className="form-row">
        <Field label="Name" name="name" required state={state} defaultValue={defaults.name} autoComplete="name" />
        <Field label="Mobile" name="mobile" type="tel" required state={state} defaultValue={defaults.phone} inputMode="numeric" maxLength={10} hint="10-digit mobile" autoComplete="tel-national" />
      </div>
      <div className="form-row">
        <Field label="Email" name="email" type="email" state={state} defaultValue={defaults.email} autoComplete="email" />
        <Field label="Business / firm" name="business" state={state} defaultValue={defaults.businessName} autoComplete="organization" />
      </div>
      <div className={showOrderRef ? "form-row" : ""}>
        <Field label="Topic" name="topic" required options={topics} state={state} />
        {showOrderRef && <Field label="Order / invoice number" name="orderRef" state={state} />}
      </div>
      <Field label="Message" name="message" type="textarea" required state={state} placeholder="Describe what you need — model numbers, quantities, serial numbers or the fault." />
      <Submit pending={pending} pendingText="Sending…">{submitLabel}</Submit>
    </form>
  );
}
