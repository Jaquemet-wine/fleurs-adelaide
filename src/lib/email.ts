import "server-only";
import { SITE } from "./site";

/**
 * Envoi d'e-mails via Resend (https://resend.com) si RESEND_API_KEY est défini.
 * Sans clé, l'envoi est simplement ignoré : le site reste utilisable (les clients
 * gardent le lien de suivi affiché à l'écran).
 */
export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || `${SITE.name} <onboarding@resend.dev>`,
        to: [to],
        subject,
        html: wrap(subject, html),
      }),
    });
    if (!res.ok) console.error("Resend", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("Envoi e-mail impossible", e);
    return false;
  }
}

export function notifyFlorist(subject: string, html: string) {
  const to = process.env.NOTIFY_EMAIL;
  return to ? sendEmail(to, subject, html) : Promise.resolve(false);
}

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function wrap(title: string, body: string) {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#FFF8EE;font-family:Arial,sans-serif;color:#1B1A3A">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-size:22px;font-weight:bold;color:#1F3BB3;margin:0 0 24px">${esc(SITE.name)}</p>
<h1 style="font-size:20px;margin:0 0 16px">${esc(title)}</h1>
<div style="font-size:15px;line-height:1.6">${body}</div>
<p style="font-size:13px;color:#555;margin-top:32px">${esc(SITE.owner)} · ${esc(SITE.tagline)}</p>
</div></body></html>`;
}

export function button(href: string, label: string) {
  return `<p style="margin:24px 0"><a href="${href}" style="background:#1F3BB3;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">${esc(label)}</a></p>`;
}
