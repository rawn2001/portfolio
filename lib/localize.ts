import type { Lang } from "@/lib/types";

/** Reads `${key}_fr` / `${key}_en` from a row, falling back to the other language if one is empty. */
export function t<T extends Record<string, unknown>>(row: T, key: string, lang: Lang): string {
  const main = row[`${key}_${lang}`];
  const other = row[`${key}_${lang === "fr" ? "en" : "fr"}`];
  return (typeof main === "string" && main.trim() ? main : typeof other === "string" ? other : "") as string;
}

export function tl<T extends Record<string, unknown>>(row: T, key: string, lang: Lang): string[] {
  const main = row[`${key}_${lang}`];
  const other = row[`${key}_${lang === "fr" ? "en" : "fr"}`];
  const pick = Array.isArray(main) && main.length ? main : Array.isArray(other) ? other : [];
  return (pick as string[]).filter((x) => typeof x === "string" && x.trim());
}

export function paragraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** "2026-06-01" → "juin 2026" / "June 2026" */
export function monthYear(iso: string, lang: Lang): string {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

export function period(
  start: string,
  end: string | null,
  isCurrent: boolean,
  lang: Lang,
  presentLabel: string,
): string {
  const a = monthYear(start, lang);
  const b = isCurrent ? presentLabel : end ? monthYear(end, lang) : null;
  return b && b !== a ? `${a} – ${b}` : a;
}

export function yearRange(
  start: number | null,
  end: number | null,
  isCurrent: boolean,
  presentLabel: string,
): string {
  if (start && (isCurrent || end)) return `${start} – ${isCurrent ? presentLabel : end}`;
  return String(end ?? start ?? "");
}
