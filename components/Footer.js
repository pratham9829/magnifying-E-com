import Link from "next/link";
import Icon from "./Icon";
import { Logo } from "./Header";
import NewsletterForm from "./NewsletterForm";
import InstallApp from "./InstallApp";
import { SITE, bankReady } from "@/data/site";

export default function Footer({ categories = [] }) {
  return (
    <footer className="footer">
      <div className="wrap" style={{ paddingTop: 40 }}>
        <div className="newsletter" style={{ background: "rgba(255,255,255,.04)", border: "1px solid #23365c" }}>
          <div>
            <h2 style={{ fontSize: 22 }}>Weekly price drops &amp; new stock</h2>
            <p style={{ margin: 0 }}>One email a week with deals, new arrivals and dealer offers. Unsubscribe anytime.</p>
          </div>
          <NewsletterForm />
        </div>
      </div>
      <div className="wrap footer-top">
        <div>
          <Logo light />
          <p style={{ marginTop: 16 }}>
            Since {SITE.since}, delivering authorized IT hardware across Rajasthan and pan-India — reseller pricing, verified
            inventory, same-day dispatch and in-house RMA support.
          </p>
          <ul className="footer-contact" style={{ marginTop: 14 }}>
            <li><Icon name="pin" size={16} /> {SITE.kota.address}</li>
            <li><Icon name="telephone" size={16} /> <a href={`tel:${SITE.counterPhone.tel}`}>{SITE.counterPhone.label}</a></li>
            <li><Icon name="mail" size={16} /> <a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><Icon name="whatsapp" size={16} /> <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener">WhatsApp support</a></li>
            <li><Icon name="clock" size={16} /> {SITE.hours}</li>
          </ul>
          <div className="footer-badges"><span>GSTIN {SITE.gstin}</span><span>Authorized reseller</span><span>Same-day dispatch</span></div>
          <div className="footer-app">
            <span><Icon name="phone" size={18} /> <b>Get the {SITE.name} app</b><small>Install on Android, iPhone or desktop — no app store needed.</small></span>
            <InstallApp className="btn-sm" />
          </div>
          <div className="footer-social" aria-label="Follow us">
            {SITE.social.map((s) => <a key={s.name} href={s.url} target="_blank" rel="noopener me">{s.name}</a>)}
          </div>
        </div>
        <div>
          <h4>Company</h4>
          <ul>
            <li><Link href="/about">About us</Link></li>
            <li><Link href="/contact">Contact us</Link></li>
            <li><Link href="/about#services">Our services</Link></li>
            <li><Link href="/quotation">Business solutions</Link></li>
            <li><Link href="/pages">Sitemap</Link></li>
          </ul>
          <h4 style={{ marginTop: 22 }}>Business</h4>
          <ul>
            <li><Link href="/dealer-register">Become a dealer</Link></li>
            <li><Link href="/quotation">Bulk orders</Link></li>
            <li><Link href="/quotation">Request a quote</Link></li>
            <li><Link href="/dealer">Dealer dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h4>Shopping</h4>
          <ul>
            <li><Link href="/search">All products</Link></li>
            <li><Link href="/categories">Categories</Link></li>
            <li><Link href="/brands">Brands</Link></li>
            <li><Link href="/search?sort=best">Best sellers</Link></li>
            <li><Link href="/search?sort=new">New arrivals</Link></li>
            <li><Link href="/deals">Deals</Link></li>
            <li><Link href="/compare">Compare products</Link></li>
          </ul>
        </div>
        <div>
          <h4>Customer support</h4>
          <ul>
            <li><Link href="/support">Support centre</Link></li>
            <li><Link href="/faq">FAQs</Link></li>
            <li><Link href="/track-order">Track order</Link></li>
            <li><Link href="/shipping-policy">Shipping policy</Link></li>
            <li><Link href="/returns-policy">Return policy</Link></li>
            <li><Link href="/rma">Warranty &amp; RMA</Link></li>
            <li><Link href="/privacy">Privacy policy</Link></li>
            <li><Link href="/terms">Terms &amp; conditions</Link></li>
          </ul>
        </div>
        <div>
          <h4>Categories</h4>
          <ul>
            {categories.map((c) => <li key={c.slug}><Link href={`/category/${c.slug}`}>{c.name}</Link></li>)}
          </ul>
          {bankReady() && (
            <>
              <h4 style={{ marginTop: 22 }}>Bank details · NEFT / RTGS</h4>
              <div className="bank">
                <div><span>BENEFICIARY</span><b>{SITE.bank.beneficiary}</b></div>
                <div><span>ACCOUNT NO.</span><b>{SITE.bank.account}</b></div>
                <div><span>IFSC</span><b>{SITE.bank.ifsc}</b></div>
                {SITE.bank.branch && <div><span>BRANCH</span><b>{SITE.bank.branch}</b></div>}
              </div>
            </>
          )}
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© {SITE.since}–{new Date().getFullYear()} {SITE.legalName} ({SITE.name}). CIN {SITE.cin}. All rights reserved.</span>
        <nav>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/shipping-policy">Shipping</Link>
          <Link href="/returns-policy">Returns</Link>
        </nav>
      </div>
    </footer>
  );
}
