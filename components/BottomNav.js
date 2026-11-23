"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";
import { useStore } from "./StoreProvider";
import { SITE } from "@/data/site";

const ITEMS = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/categories", label: "Categories", icon: "grid" },
  { href: "/wishlist", label: "Wishlist", icon: "heart" },
  { href: "/account", label: "Account", icon: "user" },
  { href: "/cart", label: "Cart", icon: "cart" },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { cart, wishlist } = useStore();
  if (pathname.startsWith("/admin")) return null;
  return (
    <>
      <a className="wa-float no-print" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">
        <Icon name="whatsapp" size={26} />
      </a>
      <nav className="bottomnav" aria-label="Quick navigation">
        {ITEMS.map((i) => {
          const n = i.href === "/cart" ? cart.count : i.href === "/wishlist" ? wishlist.slugs.length : 0;
          return (
            <Link key={i.href} href={i.href} className={pathname === i.href ? "active" : ""}>
              <Icon name={i.icon} size={20} />
              {i.label}
              {n > 0 && <span className="count">{n}</span>}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
