"use client";
import { finalizeUpload } from "@/app/(admin)/admin/actions";
import { createBrowser } from "@/lib/supabase/browser";
import { STORAGE_BUCKET } from "@/lib/env";
import { maxBytesFor, MIME_BY_ACCEPT, safeFileName, sniffMime, type Accept, type UploadFolder } from "@/lib/files";

/**
 * Uploads straight from the browser to Supabase Storage (so the 4.5 MB serverless body limit never applies).
 * Layers: 1) size + MIME + magic-bytes check here, 2) bucket limits (10 MB, images/PDF only) enforced by Supabase,
 * 3) RLS: only the admin can write, 4) the server re-checks the real file type and deletes it if it does not match.
 */
export async function uploadFile(file: File, folder: UploadFolder, accept: Accept): Promise<string> {
  if (file.size > maxBytesFor(accept)) throw new Error(`Fichier trop lourd (${maxBytesFor(accept) / 1048576} Mo maximum).`);
  const allowed = MIME_BY_ACCEPT[accept];
  if (!allowed.includes(file.type)) throw new Error("Type de fichier non autorisé.");
  const head = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  const real = sniffMime(head);
  if (real !== file.type) throw new Error("Le contenu du fichier ne correspond pas à son type.");

  const path = `${folder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}-${safeFileName(file.name)}`;
  const { error } = await createBrowser().storage.from(STORAGE_BUCKET).upload(path, file, { contentType: file.type, upsert: false, cacheControl: "31536000" });
  if (error) throw new Error(`Échec de l'envoi : ${error.message}`);
  const check = await finalizeUpload(path, accept);
  if (!check.ok) throw new Error(check.error ?? "Fichier refusé.");
  return path;
}
