"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/types";

/** Switches FR/EN keeping the current page, and remembers the choice (cookie) for the next visit. */
export function LangSwitcher({ lang, label }: { lang: Lang; label: string }) {
  const pathname = usePathname() || `/${lang}`;
  const rest = pathname.replace(/^\/(fr|en)(?=\/|$)/, "");
  return (
    <div role="group" aria-label={label} className="glass flex items-center rounded-full p-0.5 text-xs font-semibold">
      {(["fr", "en"] as const).map((l) => (
        <Link
          key={l}
          href={`/${l}${rest}`}
          hrefLang={l}
          lang={l}
          aria-current={l === lang ? "true" : undefined}
          onClick={() => {
            document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
          }}
          className={`rounded-full px-3 py-1.5 transition ${
            l === lang ? "bg-accent" : "text-muted hover:text-fg"
          }`}
          style={l === lang ? { color: "var(--bg)" } : undefined}
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
