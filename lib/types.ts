// Shared types: they mirror the PostgreSQL schema in supabase/schema.sql.

export type Lang = "fr" | "en";
export const LANGS: Lang[] = ["fr", "en"];
export const DEFAULT_LANG: Lang = "fr";

export function isLang(v: string | undefined | null): v is Lang {
  return v === "fr" || v === "en";
}

export const PROJECT_CATEGORIES = [
  "ai",
  "data-science",
  "nlp",
  "computer-vision",
  "web",
  "embedded",
] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const CERT_KINDS = ["certification", "award", "participation"] as const;
export type CertKind = (typeof CERT_KINDS)[number];

export const SECTION_KEYS = [
  "about",
  "experience",
  "projects",
  "skills",
  "education",
  "certifications",
  "contact",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export interface Profile {
  id: number;
  full_name: string;
  title_fr: string;
  title_en: string;
  headline_fr: string | null;
  headline_en: string | null;
  intro_fr: string | null;
  intro_en: string | null;
  about_fr: string | null;
  about_en: string | null;
  objective_fr: string | null;
  objective_en: string | null;
  roles_fr: string[];
  roles_en: string[];
  highlights_fr: string[];
  highlights_en: string[];
  email: string;
  phone: string | null;
  location_fr: string | null;
  location_en: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  photo_path: string | null;
  cv_path: string | null;
}

export interface SiteSection {
  key: SectionKey;
  visible: boolean;
  sort_order: number;
  eyebrow_fr: string | null;
  eyebrow_en: string | null;
  title_fr: string;
  title_en: string;
  subtitle_fr: string | null;
  subtitle_en: string | null;
}

export interface SkillCategory {
  id: string;
  key: string;
  name_fr: string;
  name_en: string;
  icon: string | null;
  sort_order: number;
  published: boolean;
}

export interface Skill {
  id: string;
  category_id: string;
  name: string;
  icon_slug: string | null;
  sort_order: number;
  published: boolean;
}

export interface Experience {
  id: string;
  company: string;
  company_url: string | null;
  position_fr: string;
  position_en: string;
  location: string | null;
  start_date: string; // ISO date (yyyy-mm-dd)
  end_date: string | null;
  is_current: boolean;
  summary_fr: string | null;
  summary_en: string | null;
  responsibilities_fr: string[];
  responsibilities_en: string[];
  achievements_fr: string[];
  achievements_en: string[];
  technologies: string[];
  sort_order: number;
  published: boolean;
}

export interface Education {
  id: string;
  institution: string;
  location: string | null;
  degree_fr: string;
  degree_en: string;
  start_year: number | null;
  end_year: number | null;
  is_current: boolean;
  description_fr: string | null;
  description_en: string | null;
  sort_order: number;
  published: boolean;
}

export interface Certification {
  id: string;
  kind: CertKind;
  title_fr: string;
  title_en: string;
  issuer: string | null;
  year: number | null;
  description_fr: string | null;
  description_en: string | null;
  file_path: string | null;
  sort_order: number;
  published: boolean;
}

export interface SpokenLanguage {
  id: string;
  name_fr: string;
  name_en: string;
  level_fr: string;
  level_en: string;
  sort_order: number;
  published: boolean;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  categories: ProjectCategory[];
  kind_fr: string | null;
  kind_en: string | null;
  status_fr: string | null;
  status_en: string | null;
  summary_fr: string;
  summary_en: string;
  problem_fr: string | null;
  problem_en: string | null;
  solution_fr: string | null;
  solution_en: string | null;
  contribution_fr: string | null;
  contribution_en: string | null;
  highlights_fr: string[];
  highlights_en: string[];
  technologies: string[];
  github_url: string | null;
  demo_url: string | null;
  video_url?: string | null;
  video_path?: string | null;
  cover_path: string | null;
  images: string[];
  sort_order: number;
  published: boolean;
}

export interface ContactMessage {
  id: string;
  created_at: string;
  name: string;
  email: string;
  company: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  lang: Lang | null;
  email_status: "pending" | "sent" | "failed" | "skipped";
  email_error: string | null;
}

export interface PortfolioContent {
  profile: Profile;
  sections: SiteSection[];
  skillCategories: SkillCategory[];
  skills: Skill[];
  experiences: Experience[];
  education: Education[];
  certifications: Certification[];
  languages: SpokenLanguage[];
  projects: Project[];
  /** "database" when read from Supabase, "seed" when the bundled CV data is used (Supabase not configured). */
  source: "database" | "seed";
}
