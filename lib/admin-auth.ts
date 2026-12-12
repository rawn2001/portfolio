import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { createServer } from "@/lib/supabase/server";

/**
 * Returns the session client + user ONLY if the visitor is logged in AND listed in public.admin_users.
 * Every admin page and every server action calls this: the proxy is not the only line of defence.
 */
export async function getAdmin() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser(); // validated against Supabase Auth, not just decoded from the cookie
  if (!user) return null;
  const { data } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!data) return null;
  return { supabase, user };
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
