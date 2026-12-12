import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "../../globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { NetworkBackground } from "@/components/site/NetworkBackground";
import { getContent } from "@/lib/content";
import { dict } from "@/lib/i18n";
import { resolveSections } from "@/lib/view";
import { siteUrl } from "@/lib/env";
import { isLang, LANGS } from "@/lib/types";
import { t } from "@/lib/localize";

export const revalidate = 60;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#060a13" },
    { media: "(prefers-color-scheme: light)", color: "#f4f6fb" },
  ],
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const { profile } = await getContent();
  const title = `${profile.full_name} — ${t(profile as unknown as Record<string, unknown>, "title", lang)}`;
  const description = t(profile as unknown as Record<string, unknown>, "intro", lang);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: `%s — ${profile.full_name}` },
    description,
    alternates: { canonical: `/${lang}`, languages: { fr: "/fr", en: "/en" } },
    openGraph: {
      type: "website",
      title,
      description,
      locale: lang === "fr" ? "fr_FR" : "en_GB",
      alternateLocale: lang === "fr" ? "en_GB" : "fr_FR",
      url: `/${lang}`,
    },
    twitter: { card: "summary", title, description },
    robots: { index: true, follow: true },
  };
}

const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=(t==="light"||t==="dark")?t:"dark"}catch(e){document.documentElement.dataset.theme="dark"}`;

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = dict(lang);
  const content = await getContent();
  const items = resolveSections(content)
    .filter((s) => s.visible)
    .map((s) => ({ key: s.key, label: d.nav[s.key] }));

  return (
    <html lang={lang} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only z-[60] rounded-lg bg-accent px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          style={{ color: "var(--bg)" }}
        >
          {d.skip}
        </a>
        <NetworkBackground />
        <Header
          lang={lang}
          name={content.profile.full_name}
          items={items}
          labels={{
            language: d.language,
            menu: d.menu,
            toDark: d.theme.toDark,
            toLight: d.theme.toLight,
            home: d.home,
          }}
        />
        <main id="main">{children}</main>
        <Footer name={content.profile.full_name} d={d} />
      </body>
    </html>
  );
}
