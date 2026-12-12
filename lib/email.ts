import "server-only";

export interface NotifiableMessage {
  id: string;
  name: string;
  email: string;
  company: string | null;
  subject: string;
  message: string;
  lang: string | null;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const oneLine = (s: string) => s.replace(/[\r\n\u2028\u2029]+/g, " ").trim();

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

/**
 * Sends the "new message" notification through Resend's REST API.
 * The API key stays on the server. Returns {ok:false,error} instead of throwing, so the caller
 * can record the failure while the message itself stays safely stored in the database.
 */
export async function sendContactNotification(m: NotifiableMessage): Promise<{ ok: boolean; error?: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, error: "RESEND_API_KEY is not configured" };

  const to = process.env.CONTACT_TO_EMAIL || "AKREMI.Raounek@esprim.tn";
  const from = process.env.RESEND_FROM || "Portfolio <onboarding@resend.dev>";
  const api = (process.env.RESEND_API_URL || "https://api.resend.com").replace(/\/+$/, "");

  const subject = `[Portfolio] ${oneLine(m.subject)}`.slice(0, 200);
  const text = [
    `Nouveau message depuis votre portfolio`,
    ``,
    `Nom : ${oneLine(m.name)}`,
    `Email : ${m.email}`,
    `Entreprise : ${m.company ? oneLine(m.company) : "—"}`,
    `Sujet : ${oneLine(m.subject)}`,
    `Langue du site : ${m.lang ?? "—"}`,
    ``,
    m.message,
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#0b1220">
  <h2 style="margin:0 0 16px">Nouveau message depuis votre portfolio</h2>
  <table style="width:100%;border-collapse:collapse;font-size:14px">
    <tr><td style="padding:6px 0;color:#566179;width:110px">Nom</td><td><b>${esc(oneLine(m.name))}</b></td></tr>
    <tr><td style="padding:6px 0;color:#566179">Email</td><td><a href="mailto:${esc(m.email)}">${esc(m.email)}</a></td></tr>
    <tr><td style="padding:6px 0;color:#566179">Entreprise</td><td>${m.company ? esc(oneLine(m.company)) : "—"}</td></tr>
    <tr><td style="padding:6px 0;color:#566179">Sujet</td><td>${esc(oneLine(m.subject))}</td></tr>
    <tr><td style="padding:6px 0;color:#566179">Langue</td><td>${esc(m.lang ?? "—")}</td></tr>
  </table>
  <div style="margin-top:18px;padding:16px;background:#f4f6fb;border-radius:10px;white-space:pre-wrap;font-size:15px;line-height:1.6">${esc(m.message)}</div>
  <p style="margin-top:18px;font-size:12px;color:#566179">Répondez directement à cet email : la réponse ira à ${esc(m.email)}. Le message est aussi dans votre boîte de réception /admin.</p>
</div>`;

  try {
    const res = await fetch(`${api}/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `portfolio-contact-${m.id}`,
      },
      body: JSON.stringify({ from, to: [to], reply_to: m.email, subject, text, html }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return { ok: false, error: `Resend ${res.status}: ${body.slice(0, 300)}` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message.slice(0, 300) : "network error" };
  }
}
