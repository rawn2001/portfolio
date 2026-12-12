import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Lightbulb, Target, UserRound } from "lucide-react";
import { GithubIcon } from "@/components/site/BrandIcons";
import { Reveal } from "@/components/site/Reveal";
import { ProjectArt } from "@/components/site/ProjectArt";
import { ProjectVideo } from "@/components/site/ProjectVideo";
import { getContent } from "@/lib/content";
import { dict } from "@/lib/i18n";
import { t, tl } from "@/lib/localize";
import { storageUrl } from "@/lib/env";
import { isLang, LANGS } from "@/lib/types";

export const revalidate = 60;

type Row = Record<string, unknown>;

export async function generateStaticParams() {
  const { projects } = await getContent();
  return LANGS.flatMap((lang) => projects.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const p = (await getContent()).projects.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.name,
    description: t(p as unknown as Row, "summary", lang),
    alternates: { canonical: `/${lang}/projects/${slug}`, languages: { fr: `/fr/projects/${slug}`, en: `/en/projects/${slug}` } },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const d = dict(lang);
  const { projects } = await getContent();
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const r = p as unknown as Row;
  const cover = storageUrl(p.cover_path);
  const gallery = p.images.map((i) => storageUrl(i)).filter(Boolean) as string[];
  const blocks = [
    { icon: Target, title: d.projects.problem, text: t(r, "problem", lang) },
    { icon: Lightbulb, title: d.projects.solution, text: t(r, "solution", lang) },
    { icon: UserRound, title: d.projects.contribution, text: t(r, "contribution", lang) },
  ].filter((b) => b.text);
  const highlights = tl(r, "highlights", lang);
  const others = projects.filter((x) => x.slug !== slug).slice(0, 3);

  return (
    <article className="section pt-28 sm:pt-32">
      <div className="container-x">
        <Reveal>
          <Link href={`/${lang}#projects`} className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-accent">
            <ArrowLeft size={16} /> {d.projects.back}
          </Link>
        </Reveal>

        <Reveal delay={0.05}>
          <header className="mt-8 max-w-4xl">
            <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              {p.categories.map((c) => (
                <span key={c} className="eyebrow">
                  {d.categories[c]}
                </span>
              ))}
              {t(r, "status", lang) && <span className="chip">{t(r, "status", lang)}</span>}
            </div>
            <h1 className="text-4xl font-bold leading-[1.05] sm:text-6xl">{p.name}</h1>
            {t(r, "kind", lang) && <p className="mt-3 text-muted">{t(r, "kind", lang)}</p>}
            <p className="mt-6 text-xl leading-relaxed text-muted">{t(r, "summary", lang)}</p>
          </header>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="glass mt-10 aspect-[21/9] overflow-hidden rounded-3xl">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} alt="" className="h-full w-full object-cover" />
            ) : (
              <ProjectArt seed={p.slug} category={p.categories[0]} />
            )}
          </div>
        </Reveal>

        <ProjectVideo lang={lang} fileUrl={storageUrl(p.video_path)} linkUrl={p.video_url ?? null} poster={cover} />

        <div className="mt-14 grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-8">
            {blocks.map((b, i) => (
              <Reveal key={b.title} delay={0.04 * i}>
                <section className="glass rounded-3xl p-7">
                  <h2 className="mb-3 flex items-center gap-3 text-xl font-semibold">
                    <span className="grid h-10 w-10 place-items-center rounded-xl text-accent" style={{ background: "var(--accent-soft)" }}>
                      <b.icon size={20} />
                    </span>
                    {b.title}
                  </h2>
                  <p className="leading-[1.8] text-muted">{b.text}</p>
                </section>
              </Reveal>
            ))}
            {highlights.length > 0 && (
              <Reveal>
                <section className="glass rounded-3xl p-7">
                  <h2 className="mb-4 text-xl font-semibold">{d.projects.highlights}</h2>
                  <ul className="space-y-3">
                    {highlights.map((h, i) => (
                      <li key={i} className="flex gap-3 leading-relaxed text-muted">
                        <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </section>
              </Reveal>
            )}
            {gallery.length > 0 && (
              <Reveal>
                <section aria-label={d.projects.gallery}>
                  <h2 className="mb-4 text-xl font-semibold">{d.projects.gallery}</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {gallery.map((g) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={g} src={g} alt="" loading="lazy" className="glass w-full rounded-2xl object-cover" />
                    ))}
                  </div>
                </section>
              </Reveal>
            )}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            {p.technologies.length > 0 && (
              <Reveal>
                <div className="glass rounded-3xl p-6">
                  <h2 className="eyebrow mb-4">{d.projects.technologies}</h2>
                  <ul className="flex flex-wrap gap-2">
                    {p.technologies.map((x) => (
                      <li key={x} className="chip">
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}
            <Reveal delay={0.05}>
              <div className="glass rounded-3xl p-6">
                <h2 className="eyebrow mb-4">{d.projects.links}</h2>
                {p.github_url || p.demo_url ? (
                  <div className="flex flex-col gap-3">
                    {p.github_url && (
                      <a href={p.github_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost justify-start">
                        <GithubIcon size={18} /> {d.projects.github}
                      </a>
                    )}
                    {p.demo_url && (
                      <a href={p.demo_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary justify-start">
                        <ExternalLink size={18} /> {d.projects.demo}
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted">{d.projects.noLinks}</p>
                )}
              </div>
            </Reveal>
          </aside>
        </div>

        {others.length > 0 && (
          <section className="mt-20 border-t border-line pt-12" aria-label={d.projects.others}>
            <h2 className="mb-6 text-2xl font-semibold">{d.projects.others}</h2>
            <ul className="grid gap-4 sm:grid-cols-3">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/${lang}/projects/${o.slug}`} className="glass group flex h-full items-center justify-between gap-3 rounded-2xl p-5 transition hover:border-accent/50">
                    <span className="font-medium">{o.name}</span>
                    <ArrowRight size={18} className="shrink-0 text-accent transition group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
