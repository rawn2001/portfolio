"use client";
import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteStorageFile } from "@/app/(admin)/admin/actions";
import { storageUrl } from "@/lib/env";
import { MIME_BY_ACCEPT, type UploadFolder } from "@/lib/files";
import { uploadFile } from "@/lib/upload-client";

export interface MediaFile {
  path: string;
  name: string;
  size: number;
  used: boolean;
}

const FOLDERS: { key: UploadFolder; label: string; accept: "image" | "pdf" | "image-pdf" }[] = [
  { key: "profile", label: "Photo de profil", accept: "image" },
  { key: "cv", label: "CV (PDF)", accept: "pdf" },
  { key: "projects", label: "Images de projets", accept: "image" },
  { key: "certs", label: "Certificats", accept: "image-pdf" },
];

const kb = (n: number) => (n > 1_048_576 ? `${(n / 1_048_576).toFixed(1)} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`);

export function MediaManager({ files }: { files: MediaFile[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const refs = useRef<Record<string, HTMLInputElement | null>>({});

  async function onPick(folder: UploadFolder, accept: "image" | "pdf" | "image-pdf", list: FileList | null) {
    if (!list?.length) return;
    setBusy(folder);
    setError("");
    try {
      for (const f of Array.from(list)) await uploadFile(f, folder, accept);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de l'envoi");
    } finally {
      setBusy(null);
      const el = refs.current[folder];
      if (el) el.value = "";
    }
  }

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Images &amp; fichiers</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Tous les fichiers du site. Pour <strong>remplacer</strong> la photo, le CV ou une image de projet, utilisez le champ correspondant dans la fiche (l&apos;ancien fichier est supprimé automatiquement). Ici, vous pouvez envoyer, consulter et supprimer les fichiers inutilisés.
        </p>
      </header>
      {error && (
        <p role="alert" className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </p>
      )}
      <div className="space-y-10">
        {FOLDERS.map((fo) => {
          const list = files.filter((f) => f.path.startsWith(`${fo.key}/`));
          return (
            <section key={fo.key} aria-labelledby={`m-${fo.key}`}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 id={`m-${fo.key}`} className="text-xl font-semibold">
                  {fo.label} <span className="text-sm font-normal text-muted">({list.length})</span>
                </h2>
                <div>
                  <input ref={(el) => void (refs.current[fo.key] = el)} type="file" hidden multiple accept={MIME_BY_ACCEPT[fo.accept].join(",")} onChange={(e) => onPick(fo.key, fo.accept, e.target.files)} />
                  <button type="button" className="btn btn-ghost !px-4 !py-2 !text-sm" disabled={busy !== null} onClick={() => refs.current[fo.key]?.click()}>
                    {busy === fo.key ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} Envoyer
                  </button>
                </div>
              </div>
              {list.length === 0 ? (
                <p className="glass rounded-2xl p-5 text-sm text-muted">Aucun fichier.</p>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {list.map((f) => (
                    <li key={f.path} className="glass overflow-hidden rounded-2xl">
                      <a href={storageUrl(f.path) ?? "#"} target="_blank" rel="noopener noreferrer" className="block aspect-[4/3] bg-surface">
                        {f.name.toLowerCase().endsWith(".pdf") ? (
                          <span className="grid h-full place-items-center">
                            <FileText size={36} className="text-accent" />
                          </span>
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={storageUrl(f.path) ?? ""} alt="" loading="lazy" className="h-full w-full object-cover" />
                        )}
                      </a>
                      <div className="space-y-2 p-3">
                        <p className="truncate text-xs" title={f.name}>{f.name}</p>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`chip !text-[0.65rem] ${f.used ? "" : "!border-amber-400/40 !text-amber-200"}`}>{f.used ? "utilisé" : "inutilisé"} · {kb(f.size)}</span>
                          {confirm === f.path ? (
                            <button
                              type="button"
                              autoFocus
                              disabled={pending}
                              onBlur={() => setConfirm(null)}
                              onClick={() =>
                                start(async () => {
                                  const r = await deleteStorageFile(f.path);
                                  if (!r.ok) setError(r.error ?? "Échec");
                                  setConfirm(null);
                                  router.refresh();
                                })
                              }
                              className="rounded-lg bg-red-500/20 px-2.5 py-1.5 text-[0.7rem] font-semibold text-red-300"
                            >
                              {f.used ? "Utilisé ! Confirmer ?" : "Confirmer ?"}
                            </button>
                          ) : (
                            <button type="button" aria-label={`Supprimer ${f.name}`} onClick={() => setConfirm(f.path)} className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-red-300">
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
