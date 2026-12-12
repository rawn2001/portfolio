"use client";
import { ChevronDown, MapPin } from "lucide-react";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface ExperienceView {
  id: string;
  company: string;
  companyUrl: string | null;
  position: string;
  location: string | null;
  period: string;
  current: boolean;
  summary: string;
  responsibilities: string[];
  achievements: string[];
  technologies: string[];
}

export function ExperienceTimeline({
  items,
  labels,
}: {
  items: ExperienceView[];
  labels: { responsibilities: string; achievements: string; technologies: string; more: string; less: string };
}) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const reduce = useReducedMotion();

  return (
    <ol className="relative ml-3 space-y-8 sm:ml-0 sm:space-y-10">
      <span aria-hidden className="tl-line absolute bottom-0 left-0 top-2 w-px sm:left-[11.5rem]" />
      {items.map((e, idx) => {
        const hasDetails = e.responsibilities.length + e.achievements.length + e.technologies.length > 0;
        const open = openId === e.id;
        return (
          <motion.li
            key={e.id}
            className="relative grid gap-3 pl-8 sm:grid-cols-[10.5rem_1fr] sm:gap-10 sm:pl-0"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -8% 0px" }}
            transition={{ duration: 0.6, delay: Math.min(idx, 3) * 0.05 }}
          >
            <span
              aria-hidden
              className="absolute -left-[5px] top-2 h-[11px] w-[11px] rounded-full border-2 border-accent bg-bg sm:left-[11.5rem] sm:-ml-[5px]"
              style={e.current ? { boxShadow: "0 0 0 5px var(--accent-soft)", background: "var(--accent)" } : undefined}
            />
            <div className="pt-0.5 font-mono text-xs uppercase leading-relaxed tracking-wider text-muted sm:text-right">
              {e.period}
            </div>
            <div className="glass rounded-2xl p-6 transition-colors hover:border-accent/40 sm:ml-2">
              <h3 className="text-lg font-semibold sm:text-xl">{e.position}</h3>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                {e.companyUrl ? (
                  <a href={e.companyUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">
                    {e.company}
                  </a>
                ) : (
                  <span className="font-medium text-accent">{e.company}</span>
                )}
                {e.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={13} /> {e.location}
                  </span>
                )}
              </p>
              {e.summary && <p className="mt-3 leading-relaxed text-muted">{e.summary}</p>}

              {hasDetails && (
                <>
                  <div
                    className="grid transition-[grid-template-rows] duration-500 ease-out"
                    style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
                    id={`exp-${e.id}`}
                  >
                    <div className="overflow-hidden">
                      <div className="space-y-5 pt-5">
                        {e.responsibilities.length > 0 && (
                          <div>
                            <p className="eyebrow mb-2">{labels.responsibilities}</p>
                            <ul className="space-y-2 text-sm leading-relaxed text-muted">
                              {e.responsibilities.map((r, i) => (
                                <li key={i} className="flex gap-3">
                                  <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                                  {r}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {e.achievements.length > 0 && (
                          <div>
                            <p className="eyebrow mb-2">{labels.achievements}</p>
                            <ul className="space-y-2 text-sm leading-relaxed">
                              {e.achievements.map((r, i) => (
                                <li key={i} className="flex gap-3">
                                  <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent2" />
                                  {r}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {e.technologies.length > 0 && (
                          <div>
                            <p className="eyebrow mb-2">{labels.technologies}</p>
                            <div className="flex flex-wrap gap-2">
                              {e.technologies.map((t) => (
                                <span key={t} className="chip">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : e.id)}
                    aria-expanded={open}
                    aria-controls={`exp-${e.id}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                  >
                    {open ? labels.less : labels.more}
                    <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>
                </>
              )}
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
