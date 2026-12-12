import Link from "next/link";
import { ArrowRight, Download, Mail, MapPin } from "lucide-react";
import { Reveal } from "./Reveal";
import { TypedRoles } from "./TypedRoles";
import { NeuralOrb } from "./NeuralOrb";
import type { Dict } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export interface HeroData {
  name: string;
  title: string;
  headline: string;
  intro: string;
  roles: string[];
  highlights: { value: string; label: string }[];
  location: string;
  photo: string;
  cvHref: string;
  hasProjects: boolean;
  hasContact: boolean;
}

export function Hero({ lang, data, d }: { lang: Lang; data: HeroData; d: Dict }) {
  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col justify-center pb-16 pt-28 sm:pt-32" aria-labelledby="hero-title">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <Reveal>
            <p className="glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 font-mono text-xs text-muted">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              {d.hero.available}
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 id="hero-title" className="mt-6 text-5xl font-bold leading-[1.02] sm:text-7xl">
              {data.name}
            </h1>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="mt-3 font-display text-xl font-medium text-muted sm:text-2xl">{data.title}</p>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="grad-text mt-6 font-display text-2xl font-semibold leading-snug sm:text-3xl">{data.headline}</p>
          </Reveal>
          <Reveal delay={0.26}>
            <div className="mt-5">
              <TypedRoles roles={data.roles} />
            </div>
          </Reveal>
          <Reveal delay={0.32}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{data.intro}</p>
          </Reveal>
          <Reveal delay={0.38}>
            <div className="mt-9 flex flex-wrap gap-3">
              {data.hasProjects && (
                <Link href={`/${lang}#projects`} className="btn btn-primary">
                  {d.hero.ctaProjects} <ArrowRight size={18} />
                </Link>
              )}
              <a href={data.cvHref} download className="btn btn-ghost">
                <Download size={18} /> {d.hero.ctaCv}
              </a>
              {data.hasContact && (
                <Link href={`/${lang}#contact`} className="btn btn-ghost">
                  <Mail size={18} /> {d.hero.ctaContact}
                </Link>
              )}
            </div>
          </Reveal>
          {data.location && (
            <Reveal delay={0.42}>
              <p className="mt-6 flex items-center gap-2 text-sm text-muted">
                <MapPin size={15} className="text-accent" /> {data.location}
              </p>
            </Reveal>
          )}
        </div>

        <Reveal delay={0.2} y={0}>
          <NeuralOrb photo={data.photo} alt={d.hero.photoAlt} />
        </Reveal>
      </div>

      {data.highlights.length > 0 && (
        <div className="container-x mt-14 w-full">
          <Reveal delay={0.3}>
            <dl className="glass grid grid-cols-2 gap-y-5 rounded-2xl py-5 sm:grid-cols-4 sm:divide-x sm:divide-line">
              {data.highlights.slice(0, 4).map((h) => (
                <div key={h.label} className="flex flex-col-reverse px-5 text-center">
                  <dt className="mt-1 text-xs leading-snug text-muted">{h.label}</dt>
                  <dd className="font-display text-2xl font-bold sm:text-3xl">{h.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      )}
    </section>
  );
}
