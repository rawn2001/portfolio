import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/env";

/**
 * Service-role client: BYPASSES Row Level Security. Server-side only.
 * Used for exactly two things: storing contact messages and updating their email status.
 */
export function hasServiceRole(): boolean {
  return Boolean(SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/** New-style keys ("sb_secret_…") are opaque, not JWTs: they must only travel in the `apikey` header. */
const isOpaqueKey = (key: string) => key.startsWith("sb_");

export function createService() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!SUPABASE_URL || !key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured");
  return createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: isOpaqueKey(key)
      ? {
          fetch: (input, init) => {
            const headers = new Headers(init?.headers);
            if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
            return fetch(input, { ...init, headers });
          },
        }
      : undefined,
  });
}