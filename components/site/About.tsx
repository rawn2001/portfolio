import { Target, Languages as LangIcon } from "lucide-react";
import { Section } from "./Section";
import { Reveal } from "./Reveal";
import type { Dict } from "@/lib/i18n";

export function About({
  id,
  eyebrow,
  title,
  subtitle,
  paragraphs,
  objective,
  languages,
  d,
}: {
  id: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  paragraphs: string[];
  objective: string;
  languages: { name: string; level: string }[];
  d: Dict;
}) {
  const [lead, ...rest] = paragraphs;
  return (
    <Section id={id} eyebrow={eyebrow} title={title} subtitle={subtitle}>
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <div className="space-y-6">
          {lead && (
            <Reveal>
              <p className="font-display text-xl leading-relaxed sm:text-2xl">{lead}</p>
            </Reveal>
          )}
          {rest.map((p, i) => (
            <Reveal key={i} delay={0.05 * (i + 1)}>
              <p className="text-base leading-[1.8] text-muted sm:text-lg">{p}</p>
            </Reveal>
          ))}
        </div>
        <div className="space-y-5">
          {objective && (
            <Reveal delay={0.1}>
              <div className="glass relative overflow-hidden rounded-3xl p-7">
                <div
                  aria-hidden
                  className="absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-40 blur-3xl"
                  style={{ background: "var(--accent-2)" }}
                />
                <p className="eyebrow mb-3 flex items-center gap-2">
                  <Target size={14} /> {d.about.objective}
                </p>
                <p className="relative text-base leading-relaxed">{objective}</p>
              </div>
            </Reveal>
          )}
          {languages.length > 0 && (
            <Reveal delay={0.18}>
              <div className="glass rounded-3xl p-7">
                <p className="eyebrow mb-4 flex items-center gap-2">
                  <LangIcon size={14} /> {d.about.languages}
                </p>
                <ul className="divide-y divide-line">
                  {languages.map((l) => (
                    <li key={l.name} className="flex items-center justify-between py-2.5 text-sm">
                      <span className="font-medium">{l.name}</span>
                      <span className="text-muted">{l.level}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </Section>
  );
}
