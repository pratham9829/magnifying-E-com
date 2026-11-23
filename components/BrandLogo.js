import { brandLogo } from "@/data/brand-logos";

// Brand logo with the brand name as alt text; falls back to the name when no logo is on file.
export default function BrandLogo({ slug, name }) {
  const logo = brandLogo(slug);
  if (!logo) return <span className="brand-name">{name}</span>;
  return <img className={`brand-logo${logo.mono ? " mono" : ""}`} src={logo.src} alt={name} loading="lazy" decoding="async" />;
}
