import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { siteUrl } from "@/lib/env";
import { LANGS } from "@/lib/types";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getContent();
  const base = siteUrl();
  return LANGS.flatMap((lang) => [
    {
      url: `${base}/${lang}`,
      changeFrequency: "monthly" as const,
      priority: 1,
      alternates: { languages: { fr: `${base}/fr`, en: `${base}/en` } },
    },
    ...projects.map((p) => ({
      url: `${base}/${lang}/projects/${p.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: { languages: { fr: `${base}/fr/projects/${p.slug}`, en: `${base}/en/projects/${p.slug}` } },
    })),
  ]);
}
