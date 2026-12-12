import { ArrowUp } from "lucide-react";
import type { Dict } from "@/lib/i18n";

export function Footer({ name, d }: { name: string; d: Dict }) {
  return (
    <footer className="border-t border-line py-10">
      <div className="container-x flex flex-col items-center justify-between gap-4 text-center text-sm text-muted sm:flex-row sm:text-left">
        <p>
          © {new Date().getFullYear()} {name}. {d.footer.rights}
          <span className="block sm:inline sm:before:content-['_·_']">{d.footer.built}</span>
        </p>
        <a href="#top" className="inline-flex items-center gap-2 hover:text-accent">
          <ArrowUp size={16} /> {d.footer.top}
        </a>
      </div>
    </footer>
  );
}
