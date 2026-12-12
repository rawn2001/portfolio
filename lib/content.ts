import "server-only";
import { cache } from "react";
import * as seed from "@/seed/data";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import type {
  Certification,
  Education,
  Experience,
  PortfolioContent,
  Profile,
  Project,
  SiteSection,
  Skill,
  SkillCategory,
  SpokenLanguage,
} from "@/lib/types";

/** Content bundled from the CV: used as a preview until Supabase is configured and seeded. */
function seedContent(): PortfolioContent {
  const profile = { id: 1, ...seed.profile } as unknown as Profile;
  const skillCategories: SkillCategory[] = [];
  const skills: Skill[] = [];
  seed.skillCategories.forEach((c, i) => {
    const id = `seed-cat-${c.key}`;
    skillCategories.push({
      id,
      key: c.key,
      name_fr: c.name.fr,
      name_en: c.name.en,
      icon: c.icon,
      sort_order: (i + 1) * 10,
      published: true,
    });
    c.skills.forEach((s, j) =>
      skills.push({
        id: `seed-skill-${c.key}-${j}`,
        category_id: id,
        name: s.name,
        icon_slug: s.icon ?? null,
        sort_order: (j + 1) * 10,
        published: true,
      }),
    );
  });
  const withIds = <T extends object>(rows: T[], p: string) =>
    rows.map((r, i) => ({ id: `${p}-${i}`, published: true, ...r }));
  return {
    profile,
    sections: seed.sections as unknown as SiteSection[],
    skillCategories,
    skills,
    experiences: withIds(seed.experiences, "seed-exp") as unknown as Experience[],
    education: withIds(seed.education, "seed-edu") as unknown as Education[],
    certifications: withIds(seed.certifications, "seed-cert").map((c) => ({
      file_path: null,
      ...c,
    })) as unknown as Certification[],
    languages: withIds(seed.languages, "seed-lang") as unknown as SpokenLanguage[],
    projects: withIds(seed.projects, "seed-proj").map((p) => ({
      github_url: null,
      demo_url: null,
      cover_path: null,
      images: [],
      ...p,
    })) as unknown as Project[],
    source: "seed",
  };
}

/** Loads everything the public site needs. Published rows only (RLS enforces it for the anon key). */
export const getContent = cache(async (): Promise<PortfolioContent> => {
  if (!isSupabaseConfigured()) return seedContent();
  try {
    const db = createPublicClient();
    const [profile, sections, cats, skills, exps, edu, certs, langs, projects] = await Promise.all([
      db.from("profile").select("*").eq("id", 1).maybeSingle(),
      db.from("site_sections").select("*").order("sort_order"),
      db.from("skill_categories").select("*").eq("published", true).order("sort_order"),
      db.from("skills").select("*").eq("published", true).order("sort_order"),
      db.from("experiences").select("*").eq("published", true).order("sort_order"),
      db.from("education").select("*").eq("published", true).order("sort_order"),
      db.from("certifications").select("*").eq("published", true).order("sort_order"),
      db.from("languages").select("*").eq("published", true).order("sort_order"),
      db.from("projects").select("*").eq("published", true).order("sort_order"),
    ]);
    const firstError = [profile, sections, cats, skills, exps, edu, certs, langs, projects].find((r) => r.error);
    if (firstError?.error) throw new Error(firstError.error.message);
    // Supabase reachable but not seeded yet → show the CV preview instead of an empty page.
    if (!profile.data) return seedContent();
    return {
      profile: profile.data as Profile,
      sections: (sections.data ?? []) as SiteSection[],
      skillCategories: (cats.data ?? []) as SkillCategory[],
      skills: (skills.data ?? []) as Skill[],
      experiences: (exps.data ?? []) as Experience[],
      education: (edu.data ?? []) as Education[],
      certifications: (certs.data ?? []) as Certification[],
      languages: (langs.data ?? []) as SpokenLanguage[],
      projects: (projects.data ?? []) as Project[],
      source: "database",
    };
  } catch (e) {
    console.error("[content] Supabase read failed, falling back to bundled CV content:", e);
    return seedContent();
  }
});
