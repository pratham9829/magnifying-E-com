import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import AdminNav from "./AdminNav";

export const metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }) {
  await requireAdmin();
  const [pendingOrders, dealers, quotes, tickets] = await Promise.all([
    prisma.order.count({ where: { OR: [{ status: "PENDING" }, { cancelRequested: true }] } }),
    prisma.user.count({ where: { dealerStatus: "PENDING" } }),
    prisma.quotation.count({ where: { status: "NEW" } }),
    prisma.enquiry.count({ where: { status: "OPEN" } }),
  ]);
  return (
    <div className="admin-shell">
      <AdminNav counts={{ "/admin/orders": pendingOrders, "/admin/dealers": dealers, "/admin/quotations": quotes, "/admin/enquiries": tickets }} />
      <div className="admin-main">{children}</div>
    </div>
  );
}
