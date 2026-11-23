import { requireUser } from "@/lib/auth";
import { ProfileForm, PasswordForm } from "./forms";

export default async function ProfilePage() {
  const user = await requireUser("/account/profile");
  return (
    <>
      <h1 style={{ fontSize: 26 }}>Profile &amp; security</h1>
      <div className="two-col" style={{ marginTop: 18 }}>
        <div className="panel"><h2 style={{ fontSize: 18 }}>Profile</h2><ProfileForm user={{ name: user.name, phone: user.phone, gstin: user.gstin, businessName: user.businessName, email: user.email }} /></div>
        <div className="panel"><h2 style={{ fontSize: 18 }}>Change password</h2><PasswordForm /></div>
      </div>
    </>
  );
}
