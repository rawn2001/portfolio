"use client";
import { FileText, Film, Loader2, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { storageUrl, DEFAULT_PHOTO, DEFAULT_CV } from "@/lib/env";
import { maxBytesFor, MIME_BY_ACCEPT, type Accept, type UploadFolder } from "@/lib/files";
import { uploadFile } from "@/lib/upload-client";

/** Single or multiple file input backed by Supabase Storage. `value` holds storage paths. */
export function FileField({
  value,
  onChange,
  multiple,
  folder,
  accept,
  fallback,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  multiple?: boolean;
  folder: UploadFolder;
  accept: Accept;
  fallback?: "photo" | "cv";
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      const paths: string[] = [];
      for (const f of Array.from(files)) paths.push(await uploadFile(f, folder, accept));
      onChange(multiple ? [...value, ...paths] : [paths[0]]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de l'envoi");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  const show = (p: string) => {
    const url = storageUrl(p);
    const isPdf = p.toLowerCase().endsWith(".pdf");
    const isVideo = /\.(mp4|webm)$/i.test(p);
    return (
      <li key={p} className="glass flex items-center gap-3 rounded-xl p-2 pr-3">
        {isPdf || isVideo ? (
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-surface">
            {isVideo ? <Film size={22} className="text-accent" /> : <FileText size={22} className="text-accent" />}
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url ?? ""} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
        )}
        <a href={url ?? "#"} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-xs text-muted hover:text-accent">
          {p.split("/").pop()}
        </a>
        <button type="button" onClick={() => onChange(value.filter((x) => x !== p))} aria-label="Retirer" className="rounded-lg p-2 text-muted hover:bg-surface hover:text-red-300">
          <Trash2 size={16} />
        </button>
      </li>
    );
  };

  return (
    <div className="space-y-3">
      {value.length > 0 ? (
        <ul className="space-y-2">{value.map(show)}</ul>
      ) : fallback ? (
        <p className="text-xs text-muted">
          Fichier par défaut du site utilisé :{" "}
          <a className="text-accent underline" href={fallback === "photo" ? DEFAULT_PHOTO : DEFAULT_CV} target="_blank" rel="noopener noreferrer">
            voir
          </a>
        </p>
      ) : (
        <p className="text-xs text-muted">Aucun fichier.</p>
      )}
      <input ref={input} type="file" hidden multiple={multiple} accept={MIME_BY_ACCEPT[accept].join(",")} onChange={(e) => pick(e.target.files)} />
      <button type="button" className="btn btn-ghost !px-4 !py-2 !text-sm" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        {busy ? "Envoi…" : value.length && !multiple ? "Remplacer" : multiple ? "Ajouter des fichiers" : "Choisir un fichier"}
      </button>
      <p className="text-[0.7rem] text-muted">{accept === "pdf" ? "PDF" : accept === "video" ? "MP4 ou WebM" : accept === "image" ? "JPEG, PNG, WebP, AVIF" : "JPEG, PNG, WebP, AVIF ou PDF"} · {maxBytesFor(accept) / 1048576} Mo max.</p>
      {error && (
        <p role="alert" className="text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
