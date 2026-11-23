import AccountNav from "@/components/AccountNav";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "My account", robots: { index: false } };

export default async function AccountLayout({ children }) {
  const user = await requireUser("/account");
  return (
    <section className="section-sm">
      <div className="wrap acct">
        <AccountNav role={user.role} dealerStatus={user.dealerStatus} />
        <div style={{ minWidth: 0 }}>{children}</div>
      </div>
    </section>
  );
}
