import { GraduationCap } from "lucide-react";
import { Section } from "./Section";
import { Reveal } from "./Reveal";

export interface EducationView {
  id: string;
  institution: string;
  location: string | null;
  degree: string;
  period: string;
  description: string;
  current: boolean;
}

export function Education({
  id,
  eyebrow,
  title,
  subtitle,
  items,
}: {
  id: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  items: EducationView[];
}) {
  return (
    <Section id={id} eyebrow={eyebrow} title={title} subtitle={subtitle}>
      <ol className="relative space-y-6 border-l border-line pl-8 sm:pl-10">
        {items.map((e, i) => (
          <li key={e.id} className="relative">
            <span
              aria-hidden
              className="absolute -left-[2.85rem] top-5 grid h-9 w-9 place-items-center rounded-full border border-line bg-bg text-accent sm:-left-[3.35rem]"
              style={e.current ? { boxShadow: "0 0 0 5px var(--accent-soft)" } : undefined}
            >
              <GraduationCap size={17} />
            </span>
            <Reveal delay={Math.min(i, 3) * 0.06}>
              <div className="glass rounded-2xl p-6">
                <p className="font-mono text-xs uppercase tracking-wider text-muted">{e.period}</p>
                <h3 className="mt-2 text-lg font-semibold sm:text-xl">{e.degree}</h3>
                <p className="mt-1 text-sm text-accent">
                  {e.institution}
                  {e.location ? <span className="text-muted"> · {e.location}</span> : null}
                </p>
                {e.description && <p className="mt-3 text-sm leading-relaxed text-muted">{e.description}</p>}
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
