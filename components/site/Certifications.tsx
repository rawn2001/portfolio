import { Award, BadgeCheck, ExternalLink, Users, type LucideIcon } from "lucide-react";
import { Section } from "./Section";
import { Reveal } from "./Reveal";
import type { CertKind } from "@/lib/types";

export interface CertView {
  id: string;
  kind: CertKind;
  title: string;
  meta: string;
  description: string;
  fileUrl: string | null;
}

const ICON: Record<CertKind, LucideIcon> = { certification: BadgeCheck, award: Award, participation: Users };
const ORDER: CertKind[] = ["award", "certification", "participation"];

export function Certifications({
  id,
  eyebrow,
  title,
  subtitle,
  items,
  labels,
}: {
  id: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  items: CertView[];
  labels: Record<CertKind, string> & { viewFile: string };
}) {
  return (
    <Section id={id} eyebrow={eyebrow} title={title} subtitle={subtitle} alt>
      <div className="space-y-12">
        {ORDER.map((kind) => {
          const list = items.filter((i) => i.kind === kind);
          if (!list.length) return null;
          const Icon = ICON[kind];
          return (
            <div key={kind}>
              <Reveal>
                <h3 className="eyebrow mb-5 flex items-center gap-2 !text-sm">
                  <Icon size={16} /> {labels[kind]}
                </h3>
              </Reveal>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((c, i) => (
                  <li key={c.id}>
                    <Reveal delay={Math.min(i, 4) * 0.05} className="h-full">
                      <div
                        className={`glass flex h-full gap-4 rounded-2xl p-5 transition hover:-translate-y-1 ${
                          kind === "award" ? "border-accent/40" : ""
                        }`}
                      >
                        <span
                          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
                          style={{
                            background: kind === "award" ? "linear-gradient(135deg, var(--accent), var(--accent-2))" : "var(--accent-soft)",
                            color: kind === "award" ? "var(--bg)" : "var(--accent)",
                          }}
                        >
                          <Icon size={21} />
                        </span>
                        <div className="min-w-0">
                          <h4 className="font-semibold leading-snug">{c.title}</h4>
                          {c.meta && <p className="mt-1 text-sm text-muted">{c.meta}</p>}
                          {c.description && <p className="mt-2 text-sm leading-relaxed text-muted">{c.description}</p>}
                          {c.fileUrl && (
                            <a
                              href={c.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                            >
                              {labels.viewFile} <ExternalLink size={14} />
                            </a>
                          )}
                        </div>
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
