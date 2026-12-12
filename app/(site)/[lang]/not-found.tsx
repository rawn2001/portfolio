"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { dict } from "@/lib/i18n";

export default function NotFound() {
  const lang = (usePathname() || "").startsWith("/en") ? "en" : "fr";
  const d = dict(lang);
  return (
    <section className="section grid min-h-[70vh] place-items-center text-center">
      <div className="container-x">
        <p className="eyebrow">404</p>
        <h1 className="mt-4 text-4xl font-bold sm:text-5xl">{d.notFound.title}</h1>
        <p className="mt-4 text-muted">{d.notFound.text}</p>
        <Link href={`/${lang}`} className="btn btn-primary mt-8">
          {d.notFound.cta}
        </Link>
      </div>
    </section>
  );
}
