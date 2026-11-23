import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(typeof next === "string" && next.startsWith("/") ? next : user.role === "ADMIN" ? "/admin" : "/account");
  return (
    <section className="section">
      <div className="wrap auth">
        <div className="auth-card">
          <h1 style={{ fontSize: 28 }}>Sign in</h1>
          <p className="muted">Customers and dealers sign in here to track orders, see dealer prices and manage quotations.</p>
          <LoginForm next={next} />
          <div className="divider">New here?</div>
          <div style={{ display: "grid", gap: 10 }}>
            <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="btn btn-outline btn-block">Create a customer account</Link>
            <Link href="/dealer-register" className="btn btn-outline btn-block">Apply for a dealer account</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
