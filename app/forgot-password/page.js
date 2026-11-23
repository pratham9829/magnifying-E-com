import Link from "next/link";
import { ForgotForm } from "@/components/AuthForms";

export const metadata = { title: "Forgot password", robots: { index: false } };

export default function ForgotPage() {
  return (
    <section className="section">
      <div className="wrap auth">
        <div className="auth-card">
          <h1 style={{ fontSize: 28 }}>Forgot your password?</h1>
          <p className="muted">Enter your account email and we’ll send a secure link to set a new password.</p>
          <ForgotForm />
          <p style={{ textAlign: "center", marginTop: 18 }}><Link href="/login" className="linkbtn">← Back to sign in</Link></p>
        </div>
      </div>
    </section>
  );
}
