"use client";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { LangSwitcher } from "./LangSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import type { Lang } from "@/lib/types";

export interface NavItem {
  key: string;
  label: string;
}

export function Header({
  lang,
  name,
  items,
  labels,
}: {
  lang: Lang;
  name: string;
  items: NavItem[];
  labels: { language: string; menu: string; toDark: string; toLight: string; home: string };
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.key)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open ? "border-b border-line bg-bg/70 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href={`/${lang}`} className="font-display text-lg font-bold tracking-tight" aria-label={labels.home}>
          {name.split(" ")[0]}
          <span className="grad-text">.</span>
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {items.map((i) => (
            <Link
              key={i.key}
              href={`/${lang}#${i.key}`}
              aria-current={active === i.key ? "true" : undefined}
              className={`relative rounded-full px-3.5 py-2 text-sm transition ${
                active === i.key ? "text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {i.label}
              {active === i.key && (
                <span className="absolute inset-x-3.5 -bottom-0.5 h-px bg-gradient-to-r from-accent to-accent2" />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <LangSwitcher lang={lang} label={labels.language} />
          <ThemeToggle toDark={labels.toDark} toLight={labels.toLight} />
          <button
            type="button"
            className="glass grid h-10 w-10 place-items-center rounded-full lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={labels.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="container-x flex flex-col gap-1 pb-6 pt-2 lg:hidden"
          style={{ height: "calc(100dvh - 4rem)" }}
        >
          {items.map((i) => (
            <Link
              key={i.key}
              href={`/${lang}#${i.key}`}
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3.5 font-display text-2xl font-semibold text-fg transition hover:bg-surface"
            >
              {i.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
