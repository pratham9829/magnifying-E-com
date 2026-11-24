"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import SearchBox from "./SearchBox";
import InstallApp from "./InstallApp";
import { useStore } from "./StoreProvider";
import { SITE } from "@/data/site";
import { rupee } from "@/lib/pricing";

export function Logo({ light }) {
  return (
    <Link href="/" className="logo" aria-label={`${SITE.name} home`}>
      <span className="logo-mark">{SITE.short}</span>
      <span className="logo-text">
        <strong style={light ? { color: "#fff" } : undefined}>{SITE.name}</strong>
        <span>{SITE.company} · IT Hardware</span>
      </span>
    </Link>
  );
}

const shortName = (n) => n.replace(" & Computers", "").replace(" & Workstations", "").replace("LED TVs & Displays", "TVs & Displays");

export default function Header({ viewer, categories }) {
  const pathname = usePathname();
  const { cart, wishlist } = useStore();
  const [drawer, setDrawer] = useState(false);
  const [mega, setMega] = useState(false);
  const [active, setActive] = useState(categories[0]?.slug);
  const closeTimer = useRef(null);

  useEffect(() => { setDrawer(false); setMega(false); }, [pathname]);

  const openMega = (slug) => { clearTimeout(closeTimer.current); if (slug) setActive(slug); setMega(true); };
  const closeMega = () => { closeTimer.current = setTimeout(() => setMega(false), 160); };
  const cat = categories.find((c) => c.slug === active) || categories[0];

  const accountHref = viewer ? (viewer.role === "ADMIN" ? "/admin" : viewer.role === "DEALER" ? "/dealer" : "/account") : "/login";

  return (
    <>
      <div className="topstrip">
        <div className="wrap">
          <span><i className="dot" /> Same-day dispatch from Kota · GST invoice on every order</span>
          <span className="topstrip-right" style={{ gap: 18 }}>
            <InstallApp variant="link" />
            <a href={`tel:${SITE.callSales.tel}`} className="hide-sm"><Icon name="telephone" size={13} /> Sales {SITE.callSales.label}</a>
            <Link href="/track-order" className="hide-sm"><Icon name="truck" size={13} /> Track order</Link>
            <Link href="/dealer-register" className="hide-sm"><Icon name="building" size={13} /> Become a dealer</Link>
          </span>
        </div>
      </div>

      <header className="header" onMouseLeave={closeMega}>
        <div className="wrap header-main">
          <Logo />
          <SearchBox />
          <div className="header-actions">
            <a className="hact hact-hide-sm" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener" aria-label="WhatsApp support" style={{ color: "#128c4b" }}>
              <Icon name="whatsapp" size={21} />
              <span className="hact-label"><small>Support</small>WhatsApp</span>
            </a>
            <Link className="hact hact-hide-sm" href={accountHref} aria-label={viewer ? "My account" : "Sign in"}>
              <Icon name="user" size={20} />
              <span className="hact-label">
                <small>{viewer ? (viewer.role === "DEALER" ? "Dealer" : viewer.role === "ADMIN" ? "Admin" : "Hello") : "Account"}</small>
                {viewer ? viewer.name.split(" ")[0] : "Sign in"}
              </span>
            </Link>
            <Link className="hact hact-hide-sm" href="/wishlist" aria-label={`Wishlist, ${wishlist.slugs.length} items`}>
              <Icon name="heart" size={20} />
              {wishlist.slugs.length > 0 && <span className="count">{wishlist.slugs.length}</span>}
              <span className="hact-label hact-hide-sm"><small>Saved</small>Wishlist</span>
            </Link>
            <Link className="hact cart-btn" href="/cart" aria-label={`Cart, ${cart.count} items`}>
              <Icon name="cart" size={19} />
              {cart.count > 0 && <span className="count">{cart.count}</span>}
              <span className="hact-label">{cart.count ? rupee(cart.subtotal) : "Cart"}</span>
            </Link>
            <button className="menu-toggle" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}><Icon name="menu" size={24} /></button>
          </div>
        </div>

        <nav className="navbar" aria-label="Categories" style={{ position: "relative" }}>
          <div className="wrap">
            <button className="nav-all" onMouseEnter={() => openMega()} onClick={() => setMega((m) => !m)} aria-expanded={mega}>
              <Icon name="menu" size={17} /> All categories
            </button>
            <div className="nav-links">
              {categories.map((c) => (
                <Link key={c.slug} href={`/category/${c.slug}`} onMouseEnter={() => openMega(c.slug)} className={pathname === `/category/${c.slug}` ? "active" : ""}>
                  {shortName(c.name)}
                </Link>
              ))}
            </div>
            <div className="nav-right">
              <Link href="/deals"><Icon name="tag" size={15} /> Deals</Link>
              <Link href="/quotation"><Icon name="file" size={15} /> Bulk quote</Link>
            </div>
          </div>

          {mega && cat && (
            <div className="mega" onMouseEnter={() => openMega()} onMouseLeave={closeMega}>
              <div className="wrap mega-inner" style={{ padding: 0 }}>
                <div className="mega-cats">
                  {categories.map((c) => (
                    <Link key={c.slug} href={`/category/${c.slug}`} className={c.slug === cat.slug ? "on" : ""} onMouseEnter={() => setActive(c.slug)}>
                      <Icon name={c.icon} size={18} /> {c.name} <span>{c.count || ""}</span>
                    </Link>
                  ))}
                </div>
                <div className="mega-panel">
                  <h3><Icon name={cat.icon} size={22} /> {cat.name}</h3>
                  <div className="mega-subs">
                    {cat.subs.map((s) => (
                      <Link key={s} href={`/category/${cat.slug}?sub=${encodeURIComponent(s)}`}>{s}</Link>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <Link href={`/category/${cat.slug}`} className="btn btn-primary btn-sm">Shop all {cat.name} <Icon name="arrow" size={14} /></Link>
                    <Link href={`/quotation?need=${encodeURIComponent(cat.name)}`} className="btn btn-outline btn-sm">Request bulk quote</Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {drawer && (
        <>
          <div className="drawer-backdrop" onClick={() => setDrawer(false)} />
          <aside className="drawer" aria-label="Menu">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Logo />
              <button className="menu-toggle" aria-label="Close menu" onClick={() => setDrawer(false)}><Icon name="close" size={22} /></button>
            </div>
            <InstallApp variant="drawer" />
            <h4>Account</h4>
            <Link href={accountHref}>{viewer ? `My account (${viewer.name.split(" ")[0]})` : "Sign in / Register"}</Link>
            <Link href="/wishlist">Wishlist <span>{wishlist.slugs.length || ""}</span></Link>
            <Link href="/account/orders">My orders</Link>
            <h4>Shop by category</h4>
            {categories.map((c) => (
              <details key={c.slug}>
                <summary>{c.name}</summary>
                <Link href={`/category/${c.slug}`}>All {c.name}</Link>
                {c.subs.map((s) => <Link key={s} href={`/category/${c.slug}?sub=${encodeURIComponent(s)}`}>{s}</Link>)}
              </details>
            ))}
            <h4>Shop</h4>
            <Link href="/brands">All brands</Link>
            <Link href="/deals">Deals</Link>
            <Link href="/search?sort=new">New arrivals</Link>
            <Link href="/compare">Compare products</Link>
            <h4>Business</h4>
            <Link href="/quotation">Request a quote</Link>
            <Link href="/dealer-register">Become a dealer</Link>
            <Link href="/dealer">Dealer dashboard</Link>
            <h4>Help</h4>
            <Link href="/support">Support centre</Link>
            <Link href="/track-order">Track order</Link>
            <Link href="/contact">Contact us</Link>
          </aside>
        </>
      )}
    </>
  );
}
