import { redirect } from "next/navigation";

// Dealers now sign in with the same secure account login (email + password).
export default function DealerLogin() {
  redirect("/login?next=/dealer");
}
