import { prisma } from "@/lib/db";
import { saveTestimonial, toggleTestimonial } from "@/app/actions/admin";

export const metadata = { title: "Testimonials" };

export default async function AdminTestimonials() {
  const items = await prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <h1>Testimonials</h1>
      <p className="muted" style={{ marginTop: -6 }}>Add only genuine feedback you have permission to publish. The homepage section stays hidden until at least one active testimonial exists.</p>
      <div className="panel" style={{ marginBottom: 20 }}>
        <form action={saveTestimonial} className="form">
          <div className="form-row">
            <div className="field"><label>Customer name</label><input name="name" required /></div>
            <div className="field"><label>Company (optional)</label><input name="company" /></div>
          </div>
          <div className="field"><label>Quote</label><textarea name="quote" rows={3} required minLength={10} /></div>
          <button className="btn btn-primary" style={{ justifySelf: "start" }}>Add testimonial</button>
        </form>
      </div>
      {items.map((t) => (
        <div key={t.id} className="panel" style={{ marginBottom: 10, opacity: t.isActive ? 1 : 0.55, display: "flex", justifyContent: "space-between", gap: 14 }}>
          <div><p style={{ margin: 0 }}>“{t.quote}”</p><b style={{ fontSize: 14 }}>{t.name}</b>{t.company && <span className="muted"> · {t.company}</span>}</div>
          <div style={{ display: "flex", gap: 8, alignItems: "start" }}>
            <form action={toggleTestimonial}><input type="hidden" name="id" value={t.id} /><button className="btn btn-outline btn-sm">{t.isActive ? "Hide" : "Show"}</button></form>
            <form action={toggleTestimonial}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="delete" value="1" /><button className="btn btn-danger btn-sm">Delete</button></form>
          </div>
        </div>
      ))}
    </>
  );
}
