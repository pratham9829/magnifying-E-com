"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";

const GROUPS = [
  ["Overview", [["/admin", "Dashboard", "chart"]]],
  ["Catalogue", [["/admin/products", "Products", "package"], ["/admin/categories", "Categories", "grid"], ["/admin/brands", "Brands", "tag"]]],
  ["Sales", [["/admin/orders", "Orders", "receipt"], ["/admin/quotations", "Quotations", "file"]]],
  ["People", [["/admin/customers", "Customers", "users"], ["/admin/dealers", "Dealer approvals", "building"], ["/admin/enquiries", "Enquiries & tickets", "headset"], ["/admin/testimonials", "Testimonials", "star"]]],
];

export default function AdminNav({ counts = {} }) {
  const path = usePathname();
  return (
    <nav className="admin-side" aria-label="Admin">
      {GROUPS.map(([title, items]) => (
        <div key={title} style={{ display: "contents" }}>
          <h4>{title}</h4>
          {items.map(([href, label, icon]) => (
            <Link key={href} href={href} className={(href === "/admin" ? path === href : path.startsWith(href)) ? "on" : ""}>
              <Icon name={icon} size={17} /> {label}
              {counts[href] ? <span className="pill warn" style={{ marginLeft: "auto", padding: "1px 7px" }}>{counts[href]}</span> : null}
            </Link>
          ))}
        </div>
      ))}
      <h4>Site</h4>
      <Link href="/"><Icon name="home" size={17} /> View store</Link>
    </nav>
  );
}
