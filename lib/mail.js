// Transactional email via Resend's REST API. Without RESEND_API_KEY the message
// is printed to the server console (development only) — nothing is faked to the user.
export async function sendMail({ to, subject, text, html }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`\n[mail:dev] To: ${to}\nSubject: ${subject}\n${text}\n`);
    return { ok: false, dev: true };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM, to, subject, text, html: html || `<pre style="font-family:inherit">${text}</pre>` }),
    });
    if (!res.ok) console.error("[mail] send failed", res.status, await res.text());
    return { ok: res.ok };
  } catch (e) {
    console.error("[mail] send error", e);
    return { ok: false };
  }
}

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
