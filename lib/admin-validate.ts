import { columnsOf, type Field, type Resource } from "@/lib/admin-config";
import { STORAGE_PATH_RE } from "@/lib/files";

const URL_RE = /^https?:\/\/[^\s]+$/i;
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ------------------------------------------------------------------ validation
/** Turns the raw form values into a DB row. Unknown keys are dropped; every value is re-validated here. */
export function buildRow(res: Resource, input: Record<string, unknown>) {
  const row: Record<string, unknown> = {};
  const errors: Record<string, string> = {};

  const text = (v: unknown, f: Field, col: string) => {
    const s = typeof v === "string" ? v.trim() : "";
    const max = f.max ?? (f.type === "textarea" ? 2000 : 300);
    if (!s) {
      if (f.required) errors[col] = "Champ obligatoire";
      return null;
    }
    if (s.length > max) errors[col] = `${max} caractères maximum`;
    return s;
  };
  const list = (v: unknown, f: Field, col: string, split: RegExp | null) => {
    let arr: string[] = [];
    if (Array.isArray(v)) arr = v.map(String);
    else if (typeof v === "string") arr = split ? v.split(split) : [v];
    arr = arr.map((x) => x.trim()).filter(Boolean);
    const max = f.max ?? 300;
    if (arr.length > 60) errors[col] = "60 éléments maximum";
    if (arr.some((x) => x.length > max)) errors[col] = `${max} caractères maximum par élément`;
    return [...new Set(arr)];
  };

  for (const f of res.fields) {
    for (const col of columnsOf(f)) {
      const v = input[col];
      switch (f.type) {
        case "text":
        case "textarea":
          row[col] = text(v, f, col);
          break;
        case "lines":
          row[col] = list(v, f, col, /\r?\n/);
          break;
        case "tags":
          row[col] = list(v, { ...f, max: 60 }, col, /[,\n]/);
          break;
        case "email": {
          const s = text(v, f, col);
          if (s && (!EMAIL_RE.test(s) || s.length > (f.max ?? 254))) errors[col] = "Email invalide";
          row[col] = s;
          break;
        }
        case "slug": {
          const s = text(v, f, col);
          if (s && (!SLUG_RE.test(s) || s.length > (f.max ?? 80))) errors[col] = "Minuscules, chiffres et tirets uniquement";
          row[col] = s;
          break;
        }
        case "url": {
          const s = text(v, { ...f, max: 500 }, col);
          if (s && !URL_RE.test(s)) errors[col] = "L'URL doit commencer par http:// ou https://";
          row[col] = s;
          break;
        }
        case "select": {
          const s = typeof v === "string" && v ? v : null;
          if (s && !f.options?.some((o) => o.value === s)) errors[col] = "Valeur non autorisée";
          if (!s && f.required) errors[col] = "Champ obligatoire";
          row[col] = s;
          break;
        }
        case "multiselect": {
          const arr = Array.isArray(v) ? v.map(String) : [];
          if (arr.some((x) => !f.options?.some((o) => o.value === x))) errors[col] = "Valeur non autorisée";
          row[col] = [...new Set(arr)];
          break;
        }
        case "date": {
          const s = typeof v === "string" && v ? v : null;
          if (s && (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s)))) errors[col] = "Date invalide";
          if (!s && f.required) errors[col] = "Champ obligatoire";
          row[col] = s;
          break;
        }
        case "bool":
          row[col] = v === true;
          break;
        case "int": {
          if (v === null || v === undefined || v === "") {
            if (f.required) errors[col] = "Champ obligatoire";
            row[col] = null;
          } else {
            const n = Number(v);
            if (!Number.isInteger(n) || n < (f.min ?? -1e9) || n > (f.max ?? 1e9)) errors[col] = "Nombre invalide";
            row[col] = n;
          }
          break;
        }
        case "image":
        case "file": {
          const s = typeof v === "string" && v ? v : null;
          if (s && !STORAGE_PATH_RE.test(s)) errors[col] = "Fichier invalide";
          row[col] = s;
          break;
        }
        case "images": {
          const arr = Array.isArray(v) ? v.map(String) : [];
          if (arr.length > 12 || arr.some((x) => !STORAGE_PATH_RE.test(x))) errors[col] = "Fichiers invalides (12 max.)";
          row[col] = arr;
          break;
        }
        case "relation": {
          const s = typeof v === "string" ? v : "";
          if (!UUID_RE.test(s)) errors[col] = "Sélectionnez une valeur";
          row[col] = s || null;
          break;
        }
      }
    }
  }

  // cross-field rules
  if (res.key === "experiences") {
    if (row.is_current) row.end_date = null;
    else if (!row.end_date) errors.end_date = "Date de fin requise (ou cochez « en cours »)";
    else if (row.start_date && String(row.end_date) < String(row.start_date)) errors.end_date = "Doit être après la date de début";
  }
  if (res.key === "education" && row.is_current) row.end_year = null;
  if (res.key === "education" && row.start_year && row.end_year && Number(row.end_year) < Number(row.start_year))
    errors.end_year = "Doit être après l'année de début";
  if (res.key === "profile") {
    const h = row.highlights_fr as string[];
    const e = row.highlights_en as string[];
    for (const [col, arr] of [["highlights_fr", h], ["highlights_en", e]] as const)
      if (arr.length > 4 || arr.some((x) => !/^[^|]+\|[^|]+$/.test(x))) errors[col] = "4 lignes max., au format valeur|libellé";
  }
  return { row, errors };
}

/** storage paths referenced by a row (to clean up replaced / removed files) */
export function filePaths(res: Resource, row: Record<string, unknown> | null): string[] {
  if (!row) return [];
  const out: string[] = [];
  for (const f of res.fields) {
    if (f.type === "image" || f.type === "file") {
      const v = row[f.name];
      if (typeof v === "string" && v) out.push(v);
    }
    if (f.type === "images" && Array.isArray(row[f.name])) out.push(...(row[f.name] as string[]));
  }
  return out;
}

