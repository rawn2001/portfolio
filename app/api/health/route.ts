import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Tiny read-only DB query. Used by the keep-alive workflow so the Supabase free project is not paused for inactivity. */
export async function GET() {
  if (!isSupabaseConfigured()) return NextResponse.json({ ok: true, database: "not-configured" }, { headers: { "Cache-Control": "no-store" } });
  const { error } = await createPublicClient().from("profile").select("id", { head: true, count: "exact" });
  return NextResponse.json({ ok: !error, database: error ? "error" : "up" }, { status: error ? 503 : 200, headers: { "Cache-Control": "no-store" } });
}
