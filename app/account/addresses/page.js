import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { deleteAddress } from "@/app/actions/auth";
import AddressForm from "./AddressForm";

export default async function AddressesPage() {
  const user = await requireUser("/account/addresses");
  const addresses = await prisma.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] });
  return (
    <>
      <h1 style={{ fontSize: 26 }}>Saved addresses</h1>
      <p className="muted">Used for billing and delivery at checkout.</p>
      <div className="grid grid-2" style={{ margin: "18px 0 28px" }}>
        {addresses.map((a) => (
          <div className="panel" key={a.id}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <b>{a.label}</b>{a.isDefault && <span className="pill info">Default</span>}
            </div>
            <p style={{ margin: "8px 0", fontSize: 14 }}>{a.name} · {a.phone}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.city}, {a.state} {a.pincode}</p>
            <details>
              <summary className="linkbtn" style={{ listStyle: "none", display: "inline" }}>Edit</summary>
              <div style={{ marginTop: 12 }}><AddressForm address={a} /></div>
            </details>
            <form action={deleteAddress} style={{ display: "inline", marginLeft: 14 }}>
              <input type="hidden" name="id" value={a.id} />
              <button className="linkbtn danger">Delete</button>
            </form>
          </div>
        ))}
      </div>
      <div className="panel"><h2 style={{ fontSize: 18 }}>Add a new address</h2><AddressForm /></div>
    </>
  );
}
