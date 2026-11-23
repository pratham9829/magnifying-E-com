"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Field, FormError, Submit } from "./Form";
import { login, register, requestPasswordReset, resetPassword } from "@/app/actions/auth";

export function LoginForm({ next }) {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="form" noValidate>
      <input type="hidden" name="next" value={next || ""} />
      <FormError state={state} />
      <Field label="Email" name="email" type="email" required state={state} autoComplete="email" />
      <Field label="Password" name="password" type="password" required state={state} autoComplete="current-password" />
      <div style={{ textAlign: "right", marginTop: -6 }}><Link href="/forgot-password" className="linkbtn">Forgot password?</Link></div>
      <Submit pending={pending} className="btn btn-primary btn-block" pendingText="Signing in…">Sign in</Submit>
    </form>
  );
}

export function RegisterForm({ next }) {
  const [state, action, pending] = useActionState(register, null);
  return (
    <form action={action} className="form" noValidate>
      <input type="hidden" name="next" value={next || ""} />
      <FormError state={state} />
      <Field label="Full name" name="name" required state={state} autoComplete="name" />
      <div className="form-row">
        <Field label="Email" name="email" type="email" required state={state} autoComplete="email" />
        <Field label="Mobile" name="phone" type="tel" required state={state} autoComplete="tel-national" inputMode="numeric" maxLength={10} />
      </div>
      <Field label="Password" name="password" type="password" required state={state} autoComplete="new-password" hint="At least 8 characters" />
      <p className="muted" style={{ fontSize: 12.5, margin: 0 }}>By creating an account you agree to our <Link href="/terms" style={{ color: "var(--brand)" }}>terms</Link> and <Link href="/privacy" style={{ color: "var(--brand)" }}>privacy policy</Link>.</p>
      <Submit pending={pending} className="btn btn-primary btn-block" pendingText="Creating account…">Create account</Submit>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, null);
  if (state?.ok) {
    return (
      <div className="notice notice-ok">
        If an account exists for that email, we’ve sent a password reset link. It’s valid for 1 hour — check your spam folder too.
      </div>
    );
  }
  return (
    <form action={action} className="form" noValidate>
      <FormError state={state} />
      <Field label="Email" name="email" type="email" required state={state} autoComplete="email" />
      <Submit pending={pending} className="btn btn-primary btn-block" pendingText="Sending…">Send reset link</Submit>
    </form>
  );
}

export function ResetForm({ token }) {
  const [state, action, pending] = useActionState(resetPassword, null);
  if (state?.ok) {
    return (
      <div className="form">
        <div className="notice notice-ok">Your password has been changed. For security, you’ve been signed out on all devices.</div>
        <Link href="/login" className="btn btn-primary btn-block">Sign in</Link>
      </div>
    );
  }
  return (
    <form action={action} className="form" noValidate>
      <input type="hidden" name="token" value={token} />
      <FormError state={state} />
      <Field label="New password" name="password" type="password" required state={state} autoComplete="new-password" hint="At least 8 characters" />
      <Field label="Confirm new password" name="confirm" type="password" required state={state} autoComplete="new-password" />
      <Submit pending={pending} className="btn btn-primary btn-block" pendingText="Saving…">Set new password</Submit>
    </form>
  );
}
