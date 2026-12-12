import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { contactSchema, type ContactResponse } from "@/lib/contact-schema";
import { createService, hasServiceRole } from "@/lib/supabase/service";
import { emailConfigured, sendContactNotification } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HOURLY_LIMIT = 5; // messages per visitor (hashed IP) per hour
const MIN_FILL_MS = 2500; // a human cannot read + fill the form faster
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
const burst = new Map<string, number>(); // per-instance cool-down (extra layer; the DB limit is the reliable one)

const json = (body: ContactResponse, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

function clientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

/** Browsers always send Origin on cross-site POSTs: refuse any that is not our own host. */
function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser client (curl…): still goes through every other check
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // optional feature
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  if (Number(req.headers.get("content-length") ?? 0) > 20_000) return json({ ok: false, code: "validation" }, 413);
  if (!sameOrigin(req)) return json({ ok: false, code: "forbidden" }, 403);

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return json({ ok: false, code: "validation" }, 400);
  }
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? "")).filter(Boolean))];
    return json({ ok: false, code: "validation", fields }, 400);
  }
  const input = parsed.data;

  // Honeypot filled → it is a bot. Nothing is stored or sent (this is the only "silent" branch).
  if (input.website) return json({ ok: true, notified: true });
  if (input.elapsedMs < MIN_FILL_MS) return json({ ok: false, code: "too_fast" }, 400);

  const ip = clientIp(req);
  if (!(await verifyTurnstile(input.captcha, ip))) return json({ ok: false, code: "captcha" }, 400);

  if (!hasServiceRole()) {
    console.error("[contact] SUPABASE_SERVICE_ROLE_KEY / NEXT_PUBLIC_SUPABASE_URL missing: message NOT stored");
    return json({ ok: false, code: "unavailable" }, 503);
  }

  const ipHash = createHash("sha256")
    .update(`${process.env.IP_HASH_SALT ?? "portfolio"}:${ip}`)
    .digest("hex")
    .slice(0, 32);

  const db = createService();

  // 0. Same idempotency token = double click / network retry: acknowledge, never store or send twice
  const { data: sameToken } = await db.from("messages").select("email_status").eq("client_token", input.token).maybeSingle();
  if (sameToken) return json({ ok: true, notified: sameToken.email_status === "sent" });

  // Per-instance burst limit (cheap extra layer; the DB limit below is the reliable one)
  const last = burst.get(ipHash) ?? 0;
  if (Date.now() - last < 8000) return json({ ok: false, code: "rate_limited" }, 429);
  burst.set(ipHash, Date.now());
  if (burst.size > 500) for (const [k, t] of burst) if (Date.now() - t > 60_000) burst.delete(k);

  // 1. Hourly rate limit (stored in the database, so it works across serverless instances)
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count, error: countErr, status, statusText } = await db
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if (countErr) {
    console.error("[contact] rate-limit query failed:", { status, statusText, code: countErr.code, message: countErr.message, hint: countErr.hint });.message);
    return json({ ok: false, code: "server" }, 500);
  }
  if ((count ?? 0) >= HOURLY_LIMIT) return json({ ok: false, code: "rate_limited" }, 429);

  // 2. Duplicate submission (same sender + same text within 10 min): acknowledge without storing twice
  const email = input.email.toLowerCase();
  const { data: dup } = await db
    .from("messages")
    .select("id,email_status")
    .eq("email", email)
    .eq("message", input.message)
    .gte("created_at", new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString())
    .limit(1);
  if (dup?.length) return json({ ok: true, notified: dup[0].email_status === "sent" });

  // 3. Store first: the message is never lost, even if the email provider is down
  const { data: row, error } = await db
    .from("messages")
    .insert({
      name: input.name,
      email,
      company: input.company || null,
      subject: input.subject,
      message: input.message,
      lang: input.lang,
      client_token: input.token,
      ip_hash: ipHash,
      email_status: emailConfigured() ? "pending" : "skipped",
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      // same idempotency token: double click / network retry → already stored
      const { data: existing } = await db.from("messages").select("email_status").eq("client_token", input.token).maybeSingle();
      return json({ ok: true, notified: existing?.email_status === "sent" });
    }
    console.error("[contact] insert failed:", error.message);
    return json({ ok: false, code: "server" }, 500);
  }

  // 4. Notify by email
  if (!emailConfigured()) {
    console.warn("[contact] RESEND_API_KEY missing: message stored, no email sent");
    return json({ ok: true, notified: false });
  }
  const result = await sendContactNotification({
    id: row.id,
    name: input.name,
    email,
    company: input.company || null,
    subject: input.subject,
    message: input.message,
    lang: input.lang,
  });
  await db
    .from("messages")
    .update(
      result.ok
        ? { email_status: "sent", email_error: null, emailed_at: new Date().toISOString() }
        : { email_status: "failed", email_error: result.error?.slice(0, 500) ?? "unknown" },
    )
    .eq("id", row.id);
  if (!result.ok) console.error("[contact] email failed:", result.error);

  return json({ ok: true, notified: result.ok });
}

export function GET() {
  return new NextResponse(null, { status: 405, headers: { Allow: "POST" } });
}
