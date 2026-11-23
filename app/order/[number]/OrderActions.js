"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import { useStore } from "@/components/StoreProvider";
import { requestCancellation, retryPayment } from "@/app/actions/orders";
import { openRazorpay } from "@/app/checkout/razorpay-client";

export function ReorderButton({ items }) {
  const { cart } = useStore();
  const router = useRouter();
  const available = items.filter((i) => i.slug);
  if (!available.length) return null;
  return (
    <button className="btn btn-outline btn-sm" onClick={() => { available.forEach((i) => cart.add(i.slug, i.qty)); router.push("/cart"); }}>
      <Icon name="refresh" size={15} /> Reorder
    </button>
  );
}

export function PayNowButton({ number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div>
      <button className="btn btn-primary" disabled={busy} onClick={async () => {
        setBusy(true); setErr("");
        const res = await retryPayment(number);
        if (!res.ok) { setErr(res.error); setBusy(false); return; }
        openRazorpay(res.razorpay, {
          onSuccess: () => router.replace(`/order/${number}?paid=1`),
          onDismiss: () => { setBusy(false); router.refresh(); },
          onError: (m) => { setErr(m); setBusy(false); router.refresh(); },
        });
      }}>
        {busy ? <><span className="spinner" /> Opening payment…</> : <><Icon name="lock" size={16} /> Pay now</>}
      </button>
      {err && <p className="err" style={{ color: "var(--red)", fontSize: 13, marginTop: 6 }}>{err}</p>}
    </div>
  );
}

export function CancelForm({ number }) {
  const [state, action, pending] = useActionState(requestCancellation, null);
  const [open, setOpen] = useState(false);
  if (state?.ok) return <div className="notice notice-ok">Cancellation requested. The desk will confirm shortly; refunds for paid orders go back to the original payment method.</div>;
  if (!open) return <button className="linkbtn danger" onClick={() => setOpen(true)}>Request cancellation</button>;
  return (
    <form action={action} className="form" style={{ marginTop: 8 }}>
      <input type="hidden" name="number" value={number} />
      {state?.error && <div className="notice notice-err">{state.error}</div>}
      <div className="field"><label htmlFor="reason">Reason (optional)</label><textarea id="reason" name="reason" rows={2} maxLength={300} /></div>
      <div style={{ display: "flex", gap: 10 }}>
        <button className="btn btn-danger btn-sm" disabled={pending}>{pending ? "Sending…" : "Confirm cancellation request"}</button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpen(false)}>Keep order</button>
      </div>
    </form>
  );
}
