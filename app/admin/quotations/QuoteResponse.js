"use client";

import { useActionState } from "react";
import { respondQuotation } from "@/app/actions/admin";
import { QUOTE_STATUSES, label } from "@/lib/pricing";

export default function QuoteResponse({ q }) {
  const [state, action, pending] = useActionState(respondQuotation, null);
  return (
    <form action={action} className="form">
      <input type="hidden" name="id" value={q.id} />
      {state?.error && <div className="notice notice-err">{state.error}</div>}
      {state?.ok && <div className="notice notice-ok">{state.message}</div>}
      <div className="field"><label>Response to customer</label><textarea name="response" rows={6} defaultValue={q.response || ""} placeholder={"Line-wise rates, availability, validity…\ne.g. 10 x M126nw Plus @ ₹xx,xxx — in stock"} /></div>
      <div className="form-row">
        <div className="field"><label>Quoted total ₹ (excl. GST)</label><input type="number" name="quotedAmount" min="0" defaultValue={q.quotedAmount ?? ""} /></div>
        <div className="field"><label>Status</label><select name="status" defaultValue={q.status === "NEW" ? "QUOTED" : q.status}>{QUOTE_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select></div>
      </div>
      <label className="check"><input type="checkbox" name="notify" defaultChecked={!!q.email} disabled={!q.email} /> Email the response to the customer{q.email ? "" : " (no email given)"}</label>
      <button className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Save response"}</button>
    </form>
  );
}
