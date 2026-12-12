"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdmin, requireAdmin } from "@/lib/admin-auth";
import { ALL_RESOURCES, type Resource } from "@/lib/admin-config";
import { buildRow, filePaths } from "@/lib/admin-validate";
import { isSupabaseConfigured, storageUrl, STORAGE_BUCKET } from "@/lib/env";
import { sniffMime, STORAGE_PATH_RE } from "@/lib/files";
import { sendContactNotification } from "@/lib/email";
import { createServer } from "@/lib/supabase/server";

export interface ActionResult {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  id?: string | number;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicRevalidate() {
  // Public pages are cached (ISR): drop the cache so changes show up immediately.
  revalidatePath("/", "layout");
  revalidatePath("/[lang]", "layout"); // covers /fr, /en and every /projects/[slug]
  revalidatePath("/sitemap.xml");
}

async function removeFiles(supabase: Awaited<ReturnType<typeof createServer>>, paths: string[]) {
  const unique = [...new Set(paths)].filter((p) => STORAGE_PATH_RE.test(p));
  if (unique.length) await supabase.storage.from(STORAGE_BUCKET).remove(unique);
}

function resourceOf(key: string): Resource | null {
  return ALL_RESOURCES[key] ?? null;
}

// ------------------------------------------------------------------ CRUD
export async function saveRecord(
  resourceKey: string,
  pk: string | number | null,
  values: Record<string, unknown>,
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const res = resourceOf(resourceKey);
  if (!res) return { ok: false, error: "Ressource inconnue" };
  if (pk === null && res.canCreate === false) return { ok: false, error: "Création non autorisée" };

  const { row, errors } = buildRow(res, values);
  if (Object.keys(errors).length) return { ok: false, error: "Corrigez les champs en erreur.", fieldErrors: errors };

  const table = supabase.from(res.table);
  let oldRow: Record<string, unknown> | null = null;

  if (pk !== null) {
    const { data } = await supabase.from(res.table).select("*").eq(res.pk, pk).maybeSingle();
    oldRow = data as Record<string, unknown> | null;
    const { error, data: updated } = await table.update(row).eq(res.pk, pk).select(res.pk);
    if (error) return dbError(error.message, error.code);
    if (!updated?.length) return { ok: false, error: "Enregistrement introuvable ou accès refusé." };
  } else {
    // append at the end of its list
    if (res.sortable) {
      let q = supabase.from(res.table).select("sort_order").order("sort_order", { ascending: false }).limit(1);
      if (res.groupBy && row[res.groupBy]) q = q.eq(res.groupBy, row[res.groupBy] as string);
      const { data } = await q;
      row.sort_order = ((data?.[0]?.sort_order as number | undefined) ?? 0) + 10;
    }
    for (const [k, v] of Object.entries(res.defaults ?? {})) if (!(k in row)) row[k] = v;
    const { data, error } = await table.insert(row).select(res.pk).single();
    if (error) return dbError(error.message, error.code);
    pk = (data as unknown as Record<string, string | number>)[res.pk];
  }

  // delete files that were replaced / removed
  const before = filePaths(res, oldRow);
  const after = new Set(filePaths(res, row));
  await removeFiles(supabase, before.filter((p) => !after.has(p)));

  publicRevalidate();
  revalidatePath("/admin", "layout");
  return { ok: true, id: pk };
}

function dbError(message: string, code?: string): ActionResult {
  if (code === "23505") return { ok: false, error: "Cette valeur existe déjà (identifiant en double)." };
  if (code === "23514") return { ok: false, error: "Une valeur ne respecte pas les contraintes de la base (longueur, format…)." };
  if (code === "42501") return { ok: false, error: "Accès refusé par la sécurité de la base (RLS)." };
  return { ok: false, error: `Erreur base de données : ${message}` };
}

export async function deleteRecord(resourceKey: string, pk: string | number): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const res = resourceOf(resourceKey);
  if (!res || res.canDelete === false) return { ok: false, error: "Suppression non autorisée" };
  const { data: old } = await supabase.from(res.table).select("*").eq(res.pk, pk).maybeSingle();
  const { error, data } = await supabase.from(res.table).delete().eq(res.pk, pk).select(res.pk);
  if (error) return dbError(error.message, error.code);
  if (!data?.length) return { ok: false, error: "Enregistrement introuvable ou accès refusé." };
  await removeFiles(supabase, filePaths(res, old as Record<string, unknown> | null));
  publicRevalidate();
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function setPublished(resourceKey: string, pk: string | number, value: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const res = resourceOf(resourceKey);
  if (!res?.publishField) return { ok: false, error: "Non supporté" };
  const { error, data } = await supabase.from(res.table).update({ [res.publishField]: value === true }).eq(res.pk, pk).select(res.pk);
  if (error) return dbError(error.message, error.code);
  if (!data?.length) return { ok: false, error: "Enregistrement introuvable ou accès refusé." };
  publicRevalidate();
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** Moves an item up/down inside its list and renumbers the list (10, 20, 30…). */
export async function moveRecord(resourceKey: string, pk: string | number, dir: "up" | "down"): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const res = resourceOf(resourceKey);
  if (!res?.sortable) return { ok: false, error: "Non supporté" };
  const cols = [res.pk, "sort_order", ...(res.groupBy ? [res.groupBy] : [])].join(",");
  const { data, error } = await supabase.from(res.table).select(cols).order("sort_order").order(res.pk);
  if (error) return dbError(error.message, error.code);
  const all = (data ?? []) as unknown as Record<string, string | number>[];
  const me = all.find((r) => String(r[res.pk]) === String(pk));
  if (!me) return { ok: false, error: "Introuvable" };
  const group = res.groupBy ? all.filter((r) => r[res.groupBy!] === me[res.groupBy!]) : all;
  const i = group.findIndex((r) => String(r[res.pk]) === String(pk));
  const j = dir === "up" ? i - 1 : i + 1;
  if (j < 0 || j >= group.length) return { ok: true };
  [group[i], group[j]] = [group[j], group[i]];
  for (let n = 0; n < group.length; n++) {
    const want = (n + 1) * 10;
    if (group[n].sort_order !== want) {
      const { error: e } = await supabase.from(res.table).update({ sort_order: want }).eq(res.pk, group[n][res.pk]);
      if (e) return dbError(e.message, e.code);
    }
  }
  publicRevalidate();
  revalidatePath("/admin", "layout");
  return { ok: true };
}

// ------------------------------------------------------------------ files
/** Called by the browser right after an upload: re-checks the REAL file type server-side, deletes it if it is not allowed. */
export async function finalizeUpload(path: string, accept: "image" | "pdf" | "image-pdf"): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!STORAGE_PATH_RE.test(path)) return { ok: false, error: "Chemin invalide" };
  const url = storageUrl(path);
  if (!url) return { ok: false, error: "Stockage non configuré" };
  try {
    const r = await fetch(url, { headers: { Range: "bytes=0-31" }, cache: "no-store" });
    const buf = new Uint8Array(await r.arrayBuffer());
    const real = sniffMime(buf);
    const allowed = accept === "image" ? ["image/jpeg", "image/png", "image/webp", "image/avif"] : accept === "pdf" ? ["application/pdf"] : ["image/jpeg", "image/png", "image/webp", "image/avif", "application/pdf"];
    if (!real || !allowed.includes(real)) {
      await supabase.storage.from(STORAGE_BUCKET).remove([path]);
      return { ok: false, error: "Le contenu du fichier ne correspond pas à un type autorisé : fichier supprimé." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Impossible de vérifier le fichier." };
  }
}

export async function deleteStorageFile(path: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!STORAGE_PATH_RE.test(path)) return { ok: false, error: "Chemin invalide" };
  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([path]);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/media");
  return { ok: true };
}

// ------------------------------------------------------------------ inbox
export async function markMessage(id: string, read: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!UUID_RE.test(id)) return { ok: false, error: "Identifiant invalide" };
  const { error } = await supabase.from("messages").update({ is_read: read === true }).eq("id", id);
  if (error) return dbError(error.message, error.code);
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!UUID_RE.test(id)) return { ok: false, error: "Identifiant invalide" };
  const { error, data } = await supabase.from("messages").delete().eq("id", id).select("id");
  if (error) return dbError(error.message, error.code);
  if (!data?.length) return { ok: false, error: "Message introuvable" };
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** Re-sends the notification email of a stored message (when the first attempt failed). */
export async function retryNotification(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!UUID_RE.test(id)) return { ok: false, error: "Identifiant invalide" };
  const { data: m, error } = await supabase.from("messages").select("*").eq("id", id).maybeSingle();
  if (error || !m) return { ok: false, error: "Message introuvable" };
  const r = await sendContactNotification({
    id: m.id,
    name: m.name,
    email: m.email,
    company: m.company,
    subject: m.subject,
    message: m.message,
    lang: m.lang,
  });
  await supabase
    .from("messages")
    .update(r.ok ? { email_status: "sent", email_error: null, emailed_at: new Date().toISOString() } : { email_status: "failed", email_error: r.error?.slice(0, 500) })
    .eq("id", id);
  revalidatePath("/admin", "layout");
  return r.ok ? { ok: true } : { ok: false, error: r.error };
}

// ------------------------------------------------------------------ auth
export interface LoginState {
  error?: string;
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!isSupabaseConfigured()) return { error: "Supabase n'est pas configuré (voir README)." };
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!EMAIL_RE.test(email) || password.length < 1 || password.length > 200) return { error: "Email ou mot de passe invalide." };

  const supabase = await createServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  // One generic message for every failure: never reveal whether the email exists.
  const generic = { error: "Identifiants invalides ou accès non autorisé." };
  if (error) return generic;
  const admin = await getAdmin();
  if (!admin) {
    await supabase.auth.signOut();
    return generic;
  }
  redirect("/admin");
}

export async function logout() {
  if (isSupabaseConfigured()) {
    const supabase = await createServer();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
