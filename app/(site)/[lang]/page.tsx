import { notFound } from "next/navigation";
import { About } from "@/components/site/About";
import { Certifications } from "@/components/site/Certifications";
import { Contact } from "@/components/site/Contact";
import { Education } from "@/components/site/Education";
import { ExperienceTimeline } from "@/components/site/ExperienceTimeline";
import { Hero } from "@/components/site/Hero";
import { ProjectsExplorer } from "@/components/site/ProjectsExplorer";
import { Section } from "@/components/site/Section";
import { Skills } from "@/components/site/Skills";
import { getContent } from "@/lib/content";
import { dict } from "@/lib/i18n";
import { brandIcon } from "@/lib/icons";
import { paragraphs, period, t, tl, yearRange } from "@/lib/localize";
import { parseHighlights, profileAssets, resolveSections, sectionText } from "@/lib/view";
import { storageUrl, siteUrl } from "@/lib/env";
import { isLang } from "@/lib/types";

export const revalidate = 60;

type Row = Record<string, unknown>;

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = dict(lang);
  const c = await getContent();
  const p = c.profile as unknown as Row;
  const { photo, cv } = profileAssets(c);
  const sections = resolveSections(c).filter((s) => s.visible);
  const present = d.experience.present;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: c.profile.full_name,
    jobTitle: t(p, "title", lang),
    email: `mailto:${c.profile.email}`,
    url: `${siteUrl()}/${lang}`,
    address: { "@type": "PostalAddress", addressLocality: "Monastir", addressCountry: "TN" },
    sameAs: [c.profile.linkedin_url, c.profile.github_url].filter(Boolean),
    alumniOf: { "@type": "CollegeOrUniversity", name: "ESPRIT" },
  };

  const renderers: Record<string, () => React.ReactNode> = {
    about: () => {
      const s = sectionText(sections.find((x) => x.key === "about")!, lang);
      return (
        <About
          key="about"
          id="about"
          {...s}
          paragraphs={paragraphs(t(p, "about", lang))}
          objective={t(p, "objective", lang)}
          languages={c.languages.map((l) => ({ name: t(l as unknown as Row, "name", lang), level: t(l as unknown as Row, "level", lang) }))}
          d={d}
        />
      );
    },
    experience: () => {
      const s = sectionText(sections.find((x) => x.key === "experience")!, lang);
      return (
        <Section key="experience" id="experience" {...s} alt>
          <ExperienceTimeline
            labels={d.experience}
            items={c.experiences.map((e) => ({
              id: e.id,
              company: e.company,
              companyUrl: e.company_url,
              position: t(e as unknown as Row, "position", lang),
              location: e.location,
              period: period(e.start_date, e.end_date, e.is_current, lang, present),
              current: e.is_current,
              summary: t(e as unknown as Row, "summary", lang),
              responsibilities: tl(e as unknown as Row, "responsibilities", lang),
              achievements: tl(e as unknown as Row, "achievements", lang),
              technologies: e.technologies,
            }))}
          />
        </Section>
      );
    },
    projects: () => {
      const s = sectionText(sections.find((x) => x.key === "projects")!, lang);
      return (
        <Section key="projects" id="projects" {...s}>
          <ProjectsExplorer
            categoryLabels={d.categories}
            labels={{ all: d.projects.all, view: d.projects.viewProject, empty: d.projects.empty, emptyFilter: d.projects.emptyFilter }}
            projects={c.projects.map((pr) => ({
              slug: pr.slug,
              name: pr.name,
              summary: t(pr as unknown as Row, "summary", lang),
              kind: t(pr as unknown as Row, "kind", lang),
              status: t(pr as unknown as Row, "status", lang),
              categories: pr.categories,
              technologies: pr.technologies,
              cover: storageUrl(pr.cover_path),
              href: `/${lang}/projects/${pr.slug}`,
            }))}
          />
        </Section>
      );
    },
    skills: () => {
      const s = sectionText(sections.find((x) => x.key === "skills")!, lang);
      const groups = c.skillCategories
        .map((cat) => ({
          id: cat.id,
          name: t(cat as unknown as Row, "name", lang),
          icon: cat.icon,
          skills: c.skills
            .filter((sk) => sk.category_id === cat.id)
            .map((sk) => ({ id: sk.id, name: sk.name, iconPath: brandIcon(sk.icon_slug)?.path ?? null })),
        }))
        .filter((g) => g.skills.length);
      return <Skills key="skills" id="skills" {...s} groups={groups} empty={d.skills.empty} />;
    },
    education: () => {
      const s = sectionText(sections.find((x) => x.key === "education")!, lang);
      return (
        <Education
          key="education"
          id="education"
          {...s}
          items={c.education.map((e) => ({
            id: e.id,
            institution: e.institution,
            location: e.location,
            degree: t(e as unknown as Row, "degree", lang),
            period: yearRange(e.start_year, e.end_year, e.is_current, present),
            description: t(e as unknown as Row, "description", lang),
            current: e.is_current,
          }))}
        />
      );
    },
    certifications: () => {
      const s = sectionText(sections.find((x) => x.key === "certifications")!, lang);
      return (
        <Certifications
          key="certifications"
          id="certifications"
          {...s}
          labels={{ ...d.certifications, viewFile: d.certifications.viewFile }}
          items={c.certifications.map((ce) => ({
            id: ce.id,
            kind: ce.kind,
            title: t(ce as unknown as Row, "title", lang),
            meta: [ce.issuer, ce.year].filter(Boolean).join(" · "),
            description: t(ce as unknown as Row, "description", lang),
            fileUrl: storageUrl(ce.file_path),
          }))}
        />
      );
    },
    contact: () => {
      const s = sectionText(sections.find((x) => x.key === "contact")!, lang);
      return (
        <Contact
          key="contact"
          id="contact"
          lang={lang}
          {...s}
          d={d}
          info={{
            email: c.profile.email,
            phone: c.profile.phone,
            location: t(p, "location", lang) || null,
            linkedin: c.profile.linkedin_url,
            github: c.profile.github_url,
          }}
        />
      );
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero
        lang={lang}
        d={d}
        data={{
          name: c.profile.full_name,
          title: t(p, "title", lang),
          headline: t(p, "headline", lang),
          intro: t(p, "intro", lang),
          roles: tl(p, "roles", lang),
          highlights: parseHighlights(tl(p, "highlights", lang)),
          location: t(p, "location", lang),
          photo,
          cvHref: cv,
          hasProjects: sections.some((s) => s.key === "projects"),
          hasContact: sections.some((s) => s.key === "contact"),
        }}
      />
      {sections.map((s) => renderers[s.key]?.())}
    </>
  );
}
