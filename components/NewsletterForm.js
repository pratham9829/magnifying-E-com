"use client";

import { useActionState } from "react";
import { subscribeNewsletter } from "@/app/actions/public";

export default function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribeNewsletter, null);
  if (state?.ok) return <p className="notice notice-ok" style={{ margin: 0 }}>Subscribed — thank you. Watch your inbox for this week’s deals.</p>;
  return (
    <form action={action} noValidate>
      <label htmlFor="nl-email" className="sr-only">Email address</label>
      <input id="nl-email" name="email" type="email" required placeholder="you@company.com" aria-invalid={!!state?.error} />
      <button className="btn btn-primary" disabled={pending}>{pending ? "Subscribing…" : "Subscribe"}</button>
      {state?.error && <p style={{ color: "#fca5a5", margin: "6px 0 0", fontSize: 13, width: "100%" }}>{state.error}</p>}
    </form>
  );
}
