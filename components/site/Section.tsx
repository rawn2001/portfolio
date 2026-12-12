import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export function Section({
  id,
  eyebrow,
  title,
  subtitle,
  children,
  alt,
}: {
  id: string;
  eyebrow?: string | null;
  title: string;
  subtitle?: string | null;
  children: ReactNode;
  alt?: boolean;
}) {
  return (
    <section id={id} className={`section ${alt ? "bg-bg2/60" : ""}`} aria-labelledby={`${id}-title`}>
      <div className="container-x">
        <Reveal>
          <header className="mb-12 max-w-3xl sm:mb-16">
            {eyebrow && <p className="eyebrow mb-4">{`// ${eyebrow}`}</p>}
            <h2 id={`${id}-title`} className="text-3xl font-bold leading-[1.1] sm:text-5xl">
              {title}
            </h2>
            {subtitle && <p className="mt-5 text-lg leading-relaxed text-muted">{subtitle}</p>}
          </header>
        </Reveal>
        {children}
      </div>
    </section>
  );
}
