import {
  BarChart3,
  BrainCircuit,
  Code2,
  Database,
  Globe,
  MessagesSquare,
  ScanEye,
  Wrench,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Section } from "./Section";
import { Reveal } from "./Reveal";
import { Spotlight } from "./Spotlight";

const ICONS: Record<string, LucideIcon> = {
  code: Code2,
  chart: BarChart3,
  brain: BrainCircuit,
  eye: ScanEye,
  message: MessagesSquare,
  globe: Globe,
  database: Database,
  wrench: Wrench,
};

export interface SkillGroup {
  id: string;
  name: string;
  icon: string | null;
  skills: { id: string; name: string; iconPath: string | null }[];
}

export function Skills({
  id,
  eyebrow,
  title,
  subtitle,
  groups,
  empty,
}: {
  id: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  groups: SkillGroup[];
  empty: string;
}) {
  return (
    <Section id={id} eyebrow={eyebrow} title={title} subtitle={subtitle} alt>
      {!groups.length ? (
        <p className="text-muted">{empty}</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g, i) => {
            const Icon = (g.icon && ICONS[g.icon]) || Sparkles;
            return (
              <Reveal key={g.id} delay={Math.min(i, 5) * 0.05}>
                <Spotlight className="glass h-full rounded-3xl p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <span
                      className="grid h-11 w-11 place-items-center rounded-xl text-accent"
                      style={{ background: "var(--accent-soft)" }}
                    >
                      <Icon size={22} />
                    </span>
                    <h3 className="text-lg font-semibold leading-tight">{g.name}</h3>
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {g.skills.map((s) => (
                      <li key={s.id} className="chip">
                        {s.iconPath && (
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden className="shrink-0 text-accent">
                            <path d={s.iconPath} />
                          </svg>
                        )}
                        {s.name}
                      </li>
                    ))}
                  </ul>
                </Spotlight>
              </Reveal>
            );
          })}
        </div>
      )}
    </Section>
  );
}
