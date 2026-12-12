// Upload rules shared by the browser (early feedback) and the server (final check).

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const UPLOAD_FOLDERS = ["profile", "cv", "projects", "certs"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];
export type Accept = "image" | "pdf" | "image-pdf";

export const MIME_BY_ACCEPT: Record<Accept, string[]> = {
  image: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  pdf: ["application/pdf"],
  "image-pdf": ["image/jpeg", "image/png", "image/webp", "image/avif", "application/pdf"],
};

/** A storage path produced by our uploader: "<folder>/<safe-file-name>" */
export const STORAGE_PATH_RE = /^(profile|cv|projects|certs)\/[A-Za-z0-9._-]{1,160}$/;

/** Detects the real type from the first bytes (a renamed .exe cannot pass as a .jpg). */
export function sniffMime(b: Uint8Array): string | null {
  const eq = (o: number, s: string) => s.split("").every((c, i) => b[o + i] === c.charCodeAt(0));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && eq(1, "PNG")) return "image/png";
  if (eq(0, "RIFF") && eq(8, "WEBP")) return "image/webp";
  if (eq(0, "%PDF-")) return "application/pdf";
  if (eq(4, "ftyp") && (eq(8, "avif") || eq(8, "avis"))) return "image/avif";
  return null;
}

export function safeFileName(name: string): string {
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) : "";
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "file"}${ext ? `.${ext}` : ""}`;
}
