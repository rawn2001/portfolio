import { Mail, MapPin, Phone } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { Section } from "./Section";
import { Reveal } from "./Reveal";
import { ContactForm } from "./ContactForm";
import type { Dict } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export function Contact({
  id,
  lang,
  eyebrow,
  title,
  subtitle,
  info,
  d,
}: {
  id: string;
  lang: Lang;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  info: { email: string; phone: string | null; location: string | null; linkedin: string | null; github: string | null };
  d: Dict;
}) {
  const rows = [
    { icon: Mail, label: d.contact.email, value: info.email, href: `mailto:${info.email}` },
    info.phone && { icon: Phone, label: d.contact.phone, value: info.phone, href: `tel:${info.phone.replace(/\s/g, "")}` },
    info.location && { icon: MapPin, label: d.contact.location, value: info.location, href: null },
    info.linkedin && {
      icon: LinkedinIcon,
      label: d.contact.linkedin,
      value: info.linkedin.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
      href: info.linkedin,
    },
    info.github && {
      icon: GithubIcon,
      label: d.contact.github,
      value: info.github.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
      href: info.github,
    },
  ].filter(Boolean) as { icon: React.ComponentType<{ size?: number }>; label: string; value: string; href: string | null }[];

  return (
    <Section id={id} eyebrow={eyebrow} title={title} subtitle={subtitle} alt>
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <Reveal>
          <ul className="space-y-3">
            {rows.map((r) => {
              const inner = (
                <>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-accent" style={{ background: "var(--accent-soft)" }}>
                    <r.icon size={20} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs uppercase tracking-wider text-muted">{r.label}</span>
                    <span className="block break-words font-medium">{r.value}</span>
                  </span>
                </>
              );
              return (
                <li key={r.label}>
                  {r.href ? (
                    <a
                      href={r.href}
                      {...(r.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="glass flex items-center gap-4 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-accent/50"
                    >
                      {inner}
                    </a>
                  ) : (
                    <div className="glass flex items-center gap-4 rounded-2xl p-4">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          <ContactForm lang={lang} d={d} turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined} />
        </Reveal>
      </div>
    </Section>
  );
}
