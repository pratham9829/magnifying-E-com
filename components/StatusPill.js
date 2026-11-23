import { label } from "@/lib/pricing";

const TONE = {
  DELIVERED: "ok", PAID: "ok", QUOTED: "ok", ACCEPTED: "ok", RESOLVED: "ok", APPROVED: "ok", CONFIRMED: "info",
  PROCESSING: "info", SHIPPED: "info", OUT_FOR_DELIVERY: "info", IN_REVIEW: "info", IN_PROGRESS: "info", COD: "info",
  PENDING: "warn", NEW: "warn", OPEN: "warn", AWAITING_TRANSFER: "warn",
  CANCELLED: "err", FAILED: "err", REJECTED: "err", REFUNDED: "", CLOSED: "",
};

export default function StatusPill({ status }) {
  return <span className={`pill ${TONE[status] || ""}`}>{label(status)}</span>;
}
