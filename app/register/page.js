import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Create account", robots: { index: false } };

export default async function RegisterPage({ searchParams }) {
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect("/account");
  return (
    <section className="section">
      <div className="wrap auth">
        <div className="auth-card">
          <h1 style={{ fontSize: 28 }}>Create your account</h1>
          <p className="muted">Save addresses, track orders, download GST invoices and reorder in one click.</p>
          <RegisterForm next={next} />
          <p className="muted" style={{ textAlign: "center", marginTop: 18, fontSize: 14 }}>
            Already have an account? <Link href="/login" style={{ color: "var(--brand)", fontWeight: 700 }}>Sign in</Link>
            <br />Buying for resale? <Link href="/dealer-register" style={{ color: "var(--brand)", fontWeight: 700 }}>Apply as a dealer</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
