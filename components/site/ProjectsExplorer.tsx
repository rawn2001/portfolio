"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Spotlight } from "./Spotlight";
import { ProjectArt } from "./ProjectArt";
import type { ProjectCategory } from "@/lib/types";

export interface ProjectCard {
  slug: string;
  name: string;
  summary: string;
  kind: string;
  status: string;
  categories: ProjectCategory[];
  technologies: string[];
  cover: string | null;
  href: string;
}

export function ProjectsExplorer({
  projects,
  categoryLabels,
  labels,
}: {
  projects: ProjectCard[];
  categoryLabels: Record<ProjectCategory, string>;
  labels: { all: string; view: string; empty: string; emptyFilter: string };
}) {
  const [active, setActive] = useState<ProjectCategory | "all">("all");
  const available = useMemo(() => {
    const set = new Set<ProjectCategory>();
    projects.forEach((p) => p.categories.forEach((c) => set.add(c)));
    return (Object.keys(categoryLabels) as ProjectCategory[]).filter((c) => set.has(c));
  }, [projects, categoryLabels]);
  const shown = active === "all" ? projects : projects.filter((p) => p.categories.includes(active));

  if (!projects.length) return <p className="text-muted">{labels.empty}</p>;

  return (
    <div>
      <div role="tablist" aria-label="Filtres" className="mb-10 flex flex-wrap gap-2.5">
        {(["all", ...available] as const).map((c) => {
          const selected = active === c;
          return (
            <button
              key={c}
              role="tab"
              type="button"
              aria-selected={selected}
              onClick={() => setActive(c)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                selected ? "border-transparent text-[var(--bg)]" : "glass text-muted hover:border-accent hover:text-fg"
              }`}
              style={selected ? { background: "linear-gradient(110deg, var(--accent), var(--accent-2))" } : undefined}
            >
              {c === "all" ? labels.all : categoryLabels[c]}
            </button>
          );
        })}
      </div>

      <motion.ul layout className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((p) => (
            <motion.li
              key={p.slug}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35 }}
            >
              <Spotlight className="glass group h-full rounded-3xl transition-transform duration-300 hover:-translate-y-1.5">
                <Link href={p.href} className="flex h-full flex-col rounded-3xl" aria-label={`${labels.view} : ${p.name}`}>
                  <div className="relative aspect-[5/2] overflow-hidden rounded-t-3xl">
                    {p.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.cover} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                    ) : (
                      <div className="h-full w-full transition duration-700 group-hover:scale-105">
                        <ProjectArt seed={p.slug} category={p.categories[0]} />
                      </div>
                    )}
                    {p.status && (
                      <span className="absolute right-3 top-3 rounded-full bg-black/55 px-3 py-1 font-mono text-[0.68rem] uppercase tracking-wider text-white backdrop-blur">
                        {p.status}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="eyebrow mb-3 !tracking-[0.12em]">{p.categories.map((c) => categoryLabels[c]).join(" · ")}</p>
                    <h3 className="text-xl font-semibold leading-tight">{p.name}</h3>
                    {p.kind && <p className="mt-1 text-xs text-muted">{p.kind}</p>}
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{p.summary}</p>
                    {p.technologies.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {p.technologies.slice(0, 4).map((t) => (
                          <span key={t} className="chip !py-0.5 !text-[0.7rem]">
                            {t}
                          </span>
                        ))}
                        {p.technologies.length > 4 && <span className="chip !py-0.5 !text-[0.7rem]">+{p.technologies.length - 4}</span>}
                      </div>
                    )}
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                      {labels.view}
                      <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              </Spotlight>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {!shown.length && <p className="mt-6 text-muted">{labels.emptyFilter}</p>}
    </div>
  );
}
