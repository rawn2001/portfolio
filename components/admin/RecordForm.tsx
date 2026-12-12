"use client";
import { Loader2, Save } from "lucide-react";
import { useState, useTransition, type ReactNode } from "react";
import { saveRecord } from "@/app/(admin)/admin/actions";
import { columnsOf, type Field, type Resource } from "@/lib/admin-config";
import { FileField } from "./FileField";

type Values = Record<string, unknown>;
export type RelationOptions = Record<string, { value: string; label: string }[]>;

function initialValues(res: Resource, row: Values | null): Values {
  const v: Values = {};
  for (const f of res.fields)
    for (const c of columnsOf(f)) {
      const raw = row ? row[c] : (res.defaults?.[c] ?? undefined);
      if (f.type === "lines" || f.type === "images") v[c] = Array.isArray(raw) ? (f.type === "lines" ? (raw as string[]).join("\n") : raw) : f.type === "lines" ? "" : [];
      else if (f.type === "tags") v[c] = Array.isArray(raw) ? (raw as string[]).join(", ") : "";
      else if (f.type === "multiselect") v[c] = Array.isArray(raw) ? raw : [];
      else if (f.type === "bool") v[c] = raw === true;
      else v[c] = raw ?? (f.type === "int" ? "" : "");
    }
  return v;
}

export function RecordForm({
  resource,
  row,
  relations,
  onSaved,
  onCancel,
  submitLabel = "Enregistrer",
}: {
  resource: Resource;
  row: Values | null;
  relations?: RelationOptions;
  onSaved: () => void;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const [values, setValues] = useState<Values>(() => initialValues(resource, row));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = (k: string, v: unknown) => setValues((s) => ({ ...s, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    start(async () => {
      const pk = row ? (row[resource.pk] as string | number) : null;
      const r = await saveRecord(resource.key, pk, values);
      if (r.ok) {
        setErrors({});
        setMessage({ ok: true, text: "Enregistré. Le site public est mis à jour." });
        onSaved();
      } else {
        setErrors(r.fieldErrors ?? {});
        setMessage({ ok: false, text: r.error ?? "Échec de l'enregistrement" });
      }
    });
  }

  const render = (f: Field, col: string, label: string): ReactNode => {
    const id = `f-${col}`;
    const err = errors[col];
    const v = values[col];
    const common = { id, "aria-invalid": err ? true : undefined, "aria-describedby": err ? `${id}-e` : undefined, className: "input" };
    let control: ReactNode;
    switch (f.type) {
      case "textarea":
      case "lines":
        control = <textarea {...common} rows={f.rows ?? (f.type === "lines" ? 5 : 4)} value={String(v ?? "")} onChange={(e) => set(col, e.target.value)} placeholder={f.placeholder} />;
        break;
      case "tags":
        control = <input {...common} value={String(v ?? "")} onChange={(e) => set(col, e.target.value)} placeholder="Python, PyTorch, Docker" />;
        break;
      case "bool":
        control = (
          <label className="inline-flex cursor-pointer items-center gap-3">
            <input id={id} type="checkbox" checked={v === true} onChange={(e) => set(col, e.target.checked)} className="h-5 w-5 accent-[var(--accent)]" />
            <span className="text-sm">{f.help ?? "Oui"}</span>
          </label>
        );
        break;
      case "select":
      case "relation": {
        const opts = f.type === "relation" ? (relations?.[f.relation!] ?? []) : (f.options ?? []);
        control = (
          <select {...common} value={String(v ?? "")} onChange={(e) => set(col, e.target.value)}>
            <option value="">— choisir —</option>
            {opts.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        );
        break;
      }
      case "multiselect":
        control = (
          <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
            {f.options!.map((o) => {
              const on = (v as string[]).includes(o.value);
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set(col, on ? (v as string[]).filter((x) => x !== o.value) : [...(v as string[]), o.value])}
                  className={`rounded-full border px-3.5 py-1.5 text-sm transition ${on ? "border-transparent bg-accent font-semibold" : "glass text-muted hover:text-fg"}`}
                  style={on ? { color: "var(--bg)" } : undefined}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        );
        break;
      case "date":
        control = <input {...common} type="date" value={String(v ?? "")} onChange={(e) => set(col, e.target.value)} />;
        break;
      case "int":
        control = <input {...common} type="number" inputMode="numeric" min={f.min} max={f.max} value={String(v ?? "")} onChange={(e) => set(col, e.target.value === "" ? "" : Number(e.target.value))} />;
        break;
      case "image":
      case "file":
        control = (
          <FileField
            value={v ? [String(v)] : []}
            onChange={(a) => set(col, a[0] ?? "")}
            folder={f.folder!}
            accept={f.accept!}
            fallback={col === "photo_path" ? "photo" : col === "cv_path" ? "cv" : undefined}
          />
        );
        break;
      case "images":
        control = <FileField multiple value={(v as string[]) ?? []} onChange={(a) => set(col, a)} folder={f.folder!} accept={f.accept!} />;
        break;
      default:
        control = (
          <input
            {...common}
            type={f.type === "email" ? "email" : f.type === "url" ? "url" : "text"}
            value={String(v ?? "")}
            onChange={(e) => set(col, e.target.value)}
            placeholder={f.placeholder ?? (f.type === "url" ? "https://…" : undefined)}
            maxLength={(f.max ?? 300) + 50}
          />
        );
    }
    return (
      <div key={col}>
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
          {label}
          {f.required && <span className="text-red-300"> *</span>}
        </label>
        {control}
        {f.help && f.type !== "bool" && <p className="mt-1 text-xs text-muted">{f.help}</p>}
        {err && (
          <p id={`${id}-e`} className="mt-1 text-xs text-red-300">
            {err}
          </p>
        )}
      </div>
    );
  };

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {resource.fields.map((f) =>
        f.bilingual ? (
          <fieldset key={f.name} className="space-y-3 rounded-2xl border border-line p-4">
            <legend className="px-2 text-sm font-semibold">
              {f.label}
              {f.required && <span className="text-red-300"> *</span>}
            </legend>
            <div className="grid gap-4 md:grid-cols-2">
              {render({ ...f, label: "", help: undefined }, `${f.name}_fr`, "🇫🇷 Français")}
              {render({ ...f, label: "", help: undefined }, `${f.name}_en`, "🇬🇧 English")}
            </div>
            {f.help && <p className="text-xs text-muted">{f.help}</p>}
          </fieldset>
        ) : (
          render(f, f.name, f.label)
        ),
      )}

      <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-solid/95 px-1 py-4 backdrop-blur">
        <p role="status" className={`text-sm ${message?.ok ? "text-emerald-400" : "text-red-300"}`}>
          {message?.text}
        </p>
        <div className="flex gap-3">
          {onCancel && (
            <button type="button" className="btn btn-ghost !py-2.5" onClick={onCancel}>
              Fermer
            </button>
          )}
          <button type="submit" className="btn btn-primary !py-2.5" disabled={pending}>
            {pending ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />} {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
