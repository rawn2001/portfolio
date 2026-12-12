import { ExternalLink } from "lucide-react";
import type { Lang } from "@/lib/types";

/** Turns a YouTube / Vimeo page link into a privacy-friendly embed URL. Returns null for anything else. */
export function embedUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\./, "").replace(/^m\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else {
        const m = u.pathname.match(/^\/(embed|shorts|live)\/([^/?]+)/);
        if (m) id = m[2];
      }
    }
    if (id && /^[A-Za-z0-9_-]{6,20}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const m = u.pathname.match(/\/(?:video\/)?(\d{4,12})/);
      if (m) return `https://player.vimeo.com/video/${m[1]}`;
    }
  } catch {
    /* invalid URL */
  }
  return null;
}

export function ProjectVideo({
  lang,
  fileUrl,
  linkUrl,
  poster,
}: {
  lang: Lang;
  fileUrl: string | null;
  linkUrl: string | null;
  poster: string | null;
}) {
  const embed = embedUrl(linkUrl);
  if (!fileUrl && !linkUrl) return null;
  const title = lang === "fr" ? "Vidéo du projet" : "Project video";
  return (
    <section className="mt-10" aria-label={title}>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {fileUrl ? (
        <video
          controls
          playsInline
          preload="metadata"
          poster={poster ?? undefined}
          className="glass aspect-video w-full rounded-3xl bg-black"
        >
          <source src={fileUrl} />
        </video>
      ) : embed ? (
        <iframe
          src={embed}
          title={title}
          loading="lazy"
          allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="glass aspect-video w-full rounded-3xl"
        />
      ) : linkUrl ? (
        <a href={linkUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
          <ExternalLink size={16} /> {lang === "fr" ? "Voir la vidéo" : "Watch the video"}
        </a>
      ) : null}
    </section>
  );
}
