"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";
import { logout } from "@/app/actions/auth";

export default function AccountNav({ role, dealerStatus }) {
  const path = usePathname();
  const items = [
    ["/account", "Dashboard", "grid"],
    ["/account/orders", "Orders", "package"],
    ["/account/quotations", "Quotations", "file"],
    ["/account/tickets", "Support tickets", "headset"],
    ["/wishlist", "Wishlist", "heart"],
    ["/account/addresses", "Addresses", "pin"],
    ["/account/profile", "Profile & security", "settings"],
  ];
  return (
    <nav className="acct-nav" aria-label="Account">
      {items.map(([href, label, icon]) => (
        <Link key={href} href={href} className={(href === "/account" ? path === href : path.startsWith(href)) ? "on" : ""}>
          <Icon name={icon} size={17} /> {label}
        </Link>
      ))}
      <hr />
      {(role === "DEALER" || dealerStatus !== "NONE") && <Link href="/dealer"><Icon name="building" size={17} /> Dealer dashboard</Link>}
      {role === "ADMIN" && <Link href="/admin"><Icon name="chart" size={17} /> Admin dashboard</Link>}
      <form action={logout}>
        <button className="linkbtn danger" style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 12px", fontSize: 14, width: "100%" }}>
          <Icon name="logout" size={17} /> Sign out
        </button>
      </form>
    </nav>
  );
}
