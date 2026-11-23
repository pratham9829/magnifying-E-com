"use client";

import { useActionState } from "react";
import { updateOrder } from "@/app/actions/admin";
import { ORDER_STATUSES, PAYMENT_STATUSES, label } from "@/lib/pricing";

export default function OrderUpdateForm({ order }) {
  const [state, action, pending] = useActionState(updateOrder, null);
  return (
    <form action={action} className="form">
      <input type="hidden" name="id" value={order.id} />
      {state?.error && <div className="notice notice-err">{state.error}</div>}
      {state?.ok && <div className="notice notice-ok">{state.message}</div>}
      <div className="form-row">
        <div className="field"><label>Order status</label><select name="status" defaultValue={order.status}>{ORDER_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select></div>
        <div className="field"><label>Payment status</label><select name="paymentStatus" defaultValue={order.paymentStatus}>{PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select></div>
      </div>
      <div className="form-row">
        <div className="field"><label>Courier</label><input name="courier" defaultValue={order.courier || ""} placeholder="e.g. Delhivery" /></div>
        <div className="field"><label>Tracking / docket no.</label><input name="trackingNumber" defaultValue={order.trackingNumber || ""} /></div>
      </div>
      <div className="field"><label>Estimated delivery</label><input type="date" name="estimatedDelivery" defaultValue={order.eta || ""} /></div>
      <div className="field"><label>Note for the timeline (visible to customer)</label><input name="note" maxLength={300} placeholder="e.g. Dispatched via Delhivery, docket 12345" /></div>
      <label className="check"><input type="checkbox" name="notify" defaultChecked /> Email the customer when the status changes</label>
      <p className="muted" style={{ fontSize: 12.5, margin: 0 }}>Setting status to Cancelled returns the items to stock. Mark payment as Paid only after you’ve confirmed the money in your bank or Razorpay dashboard.</p>
      <button className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Update order"}</button>
    </form>
  );
}
