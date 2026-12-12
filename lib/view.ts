import "server-only";
import * as seed from "@/seed/data";
import { DEFAULT_CV, DEFAULT_PHOTO, storageUrl } from "@/lib/env";
import { SECTION_KEYS, type Lang, type PortfolioContent, type SectionKey, type SiteSection } from "@/lib/types";
import { t, tl } from "@/lib/localize";

/** Section rows merged with defaults (a deleted/missing row never breaks the page). */
export function resolveSections(content: PortfolioContent): SiteSection[] {
  return SECTION_KEYS.map((key) => {
    const row = content.sections.find((s) => s.key === key);
    const def = seed.sections.find((s) => s.key === key)!;
    return (row ?? def) as SiteSection;
  }).sort((a, b) => a.sort_order - b.sort_order);
}

export function sectionText(s: SiteSection, lang: Lang) {
  return {
    eyebrow: (lang === "fr" ? s.eyebrow_fr : s.eyebrow_en) || (lang === "fr" ? s.eyebrow_en : s.eyebrow_fr) || null,
    title: t(s as unknown as Record<string, unknown>, "title", lang),
    subtitle: (lang === "fr" ? s.subtitle_fr : s.subtitle_en) || null,
  };
}

export function profileAssets(content: PortfolioContent) {
  return {
    photo: storageUrl(content.profile.photo_path) ?? DEFAULT_PHOTO,
    cv: storageUrl(content.profile.cv_path) ?? DEFAULT_CV,
  };
}

export function parseHighlights(lines: string[]) {
  return lines
    .map((l) => {
      const i = l.indexOf("|");
      return i > 0 ? { value: l.slice(0, i).trim(), label: l.slice(i + 1).trim() } : null;
    })
    .filter((x): x is { value: string; label: string } => !!x && !!x.value && !!x.label);
}

export { t, tl };
export type { SectionKey };
