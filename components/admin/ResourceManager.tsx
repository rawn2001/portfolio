"use client";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { deleteRecord, moveRecord, setPublished } from "@/app/(admin)/admin/actions";
import { RESOURCES } from "@/lib/admin-config";
import { RecordForm, type RelationOptions } from "./RecordForm";

type Row = Record<string, unknown>;

export function ResourceManager({
  resourceKey,
  rows,
  relations,
  groups,
}: {
  resourceKey: string;
  rows: Row[];
  relations?: RelationOptions;
  /** for grouped lists (skills by category) */
  groups?: { id: string; label: string }[];
}) {
  const res = RESOURCES[resourceKey];
  const router = useRouter();
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (editing && !d.open) d.showModal();
    if (!editing && d.open) d.close();
  }, [editing]);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      setError("");
      const r = await fn();
      if (!r.ok) setError(r.error ?? "Erreur");
      router.refresh();
    });

  const title = (r: Row) => String(r[`${res.titleField}_fr`] ?? r[res.titleField] ?? "(sans titre)");
  const subtitle = (r: Row) => (res.subtitleFields ?? []).map((k) => r[k]).filter(Boolean).join(" · ");

  const renderRow = (r: Row, i: number, list: Row[]) => {
    const pk = String(r[res.pk]);
    const hidden = res.publishField ? r[res.publishField] === false : false;
    return (
      <li key={pk} className={`glass flex items-center gap-3 rounded-2xl p-3 sm:p-4 ${hidden ? "opacity-60" : ""}`}>
        {res.sortable && (
          <div className="flex flex-col">
            <button type="button" aria-label="Monter" disabled={pending || i === 0} onClick={() => run(() => moveRecord(res.key, r[res.pk] as string, "up"))} className="rounded p-1 text-muted hover:text-accent disabled:opacity-25">
              <ArrowUp size={16} />
            </button>
            <button type="button" aria-label="Descendre" disabled={pending || i === list.length - 1} onClick={() => run(() => moveRecord(res.key, r[res.pk] as string, "down"))} className="rounded p-1 text-muted hover:text-accent disabled:opacity-25">
              <ArrowDown size={16} />
            </button>
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{title(r)}</p>
          {subtitle(r) && <p className="truncate text-xs text-muted">{subtitle(r)}</p>}
        </div>
        {hidden && <span className="chip !text-[0.68rem]">masqué</span>}
        <div className="flex shrink-0 items-center gap-1">
          {res.publishField && (
            <button type="button" aria-label={hidden ? "Publier" : "Masquer"} title={hidden ? "Publier" : "Masquer"} disabled={pending} onClick={() => run(() => setPublished(res.key, r[res.pk] as string, hidden))} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-fg">
              {hidden ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          )}
          <button type="button" aria-label="Modifier" title="Modifier" onClick={() => setEditing(r)} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-accent">
            <Pencil size={17} />
          </button>
          {res.canDelete !== false &&
            (confirm === pk ? (
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  setConfirm(null);
                  run(() => deleteRecord(res.key, r[res.pk] as string));
                }}
                onBlur={() => setConfirm(null)}
                autoFocus
                className="rounded-lg bg-red-500/20 px-3 py-2 text-xs font-semibold text-red-300"
              >
                Confirmer ?
              </button>
            ) : (
              <button type="button" aria-label="Supprimer" title="Supprimer" onClick={() => setConfirm(pk)} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-red-300">
                <Trash2 size={17} />
              </button>
            ))}
        </div>
      </li>
    );
  };

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{res.plural}</h1>
          {res.description && <p className="mt-2 max-w-2xl text-sm text-muted">{res.description}</p>}
        </div>
        {res.canCreate !== false && (
          <button type="button" className="btn btn-primary !py-2.5" onClick={() => setEditing("new")}>
            <Plus size={18} /> Ajouter
          </button>
        )}
      </header>

      {error && (
        <p role="alert" className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {rows.length === 0 ? (
        <div className="glass rounded-3xl p-10 text-center text-muted">
          <p>Aucun élément pour le moment.</p>
          {res.canCreate !== false && (
            <button type="button" className="btn btn-primary mt-5" onClick={() => setEditing("new")}>
              <Plus size={18} /> Ajouter le premier
            </button>
          )}
        </div>
      ) : groups ? (
        <div className="space-y-8">
          {groups.map((g) => {
            const list = rows.filter((r) => r[res.groupBy!] === g.id);
            return (
              <section key={g.id}>
                <h2 className="eyebrow mb-3">{g.label}</h2>
                {list.length ? <ul className="space-y-2.5">{list.map((r, i) => renderRow(r, i, list))}</ul> : <p className="text-sm text-muted">Aucune compétence.</p>}
              </section>
            );
          })}
        </div>
      ) : (
        <ul className="space-y-2.5">{rows.map((r, i) => renderRow(r, i, rows))}</ul>
      )}

      <dialog
        ref={dialog}
        onClose={() => setEditing(null)}
        onClick={(e) => e.target === dialog.current && setEditing(null)}
        className="m-auto w-[min(56rem,calc(100vw-1.5rem))] rounded-3xl border border-line bg-solid p-0 text-fg backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        {editing && (
          <div className="max-h-[88vh] overflow-y-auto p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold">{editing === "new" ? `Nouveau : ${res.singular}` : `Modifier : ${res.singular}`}</h2>
              <button type="button" aria-label="Fermer" onClick={() => setEditing(null)} className="rounded-lg p-2 text-muted hover:bg-surface">
                <X size={18} />
              </button>
            </div>
            <RecordForm
              key={editing === "new" ? "new" : String((editing as Row)[res.pk])}
              resource={res}
              row={editing === "new" ? null : editing}
              relations={relations}
              onSaved={() => {
                router.refresh();
                if (editing === "new") setEditing(null);
              }}
              onCancel={() => setEditing(null)}
            />
          </div>
        )}
      </dialog>
    </div>
  );
}
