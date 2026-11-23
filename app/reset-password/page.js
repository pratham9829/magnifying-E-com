import Link from "next/link";
import { ResetForm } from "@/components/AuthForms";

export const metadata = { title: "Set a new password", robots: { index: false } };

export default async function ResetPage({ searchParams }) {
  const { token } = await searchParams;
  return (
    <section className="section">
      <div className="wrap auth">
        <div className="auth-card">
          <h1 style={{ fontSize: 28 }}>Set a new password</h1>
          {typeof token === "string" && token.length > 20 ? <ResetForm token={token} /> : (
            <div className="form">
              <div className="notice notice-err">This reset link is missing or incomplete.</div>
              <Link href="/forgot-password" className="btn btn-primary btn-block">Request a new link</Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
