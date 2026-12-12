"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Award,
  BriefcaseBusiness,
  FolderKanban,
  GraduationCap,
  Images,
  Inbox,
  Languages,
  LayoutDashboard,
  LayoutList,
  LogOut,
  Menu,
  Sparkles,
  Tags,
  User,
  X,
  ExternalLink,
} from "lucide-react";
import { logout } from "@/app/(admin)/admin/actions";

const ITEMS = [
  { href: "/admin", label: "Vue d'ensemble", icon: LayoutDashboard },
  { href: "/admin/inbox", label: "Messages", icon: Inbox, badge: true },
  { href: "/admin/profile", label: "Profil & contact", icon: User },
  { href: "/admin/sections", label: "Contenu du site", icon: LayoutList },
  { href: "/admin/projects", label: "Projets", icon: FolderKanban },
  { href: "/admin/experiences", label: "Expériences", icon: BriefcaseBusiness },
  { href: "/admin/skill-categories", label: "Catégories de compétences", icon: Tags },
  { href: "/admin/skills", label: "Compétences", icon: Sparkles },
  { href: "/admin/education", label: "Formation", icon: GraduationCap },
  { href: "/admin/certifications", label: "Certifs & distinctions", icon: Award },
  { href: "/admin/languages", label: "Langues", icon: Languages },
  { href: "/admin/media", label: "Images & fichiers", icon: Images },
];

export function AdminNav({ email, unread }: { email: string; unread: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = (
    <nav aria-label="Administration" className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4">
      {ITEMS.map((i) => {
        const active = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
              active ? "bg-[var(--accent-soft)] font-semibold text-accent" : "text-muted hover:bg-surface hover:text-fg"
            }`}
          >
            <i.icon size={17} />
            <span className="flex-1">{i.label}</span>
            {i.badge && unread > 0 && (
              <span className="rounded-full bg-accent px-2 py-0.5 text-[0.68rem] font-bold" style={{ color: "var(--bg)" }}>
                {unread}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
  const footer = (
    <div className="space-y-2 border-t border-line p-3">
      <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-surface hover:text-fg">
        <ExternalLink size={17} /> Voir le site
      </a>
      <p className="truncate px-3 text-xs text-muted" title={email}>
        {email}
      </p>
      <form action={logout}>
        <button type="submit" className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-surface hover:text-red-300">
          <LogOut size={17} /> Se déconnecter
        </button>
      </form>
    </div>
  );
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-bg2 lg:flex">
        <p className="px-6 pb-1 pt-6 font-display text-lg font-bold">
          Admin<span className="grad-text">.</span>
        </p>
        {nav}
        {footer}
      </aside>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/90 px-4 py-3 backdrop-blur lg:hidden">
        <p className="font-display font-bold">
          Admin<span className="grad-text">.</span>
        </p>
        <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="glass grid h-10 w-10 place-items-center rounded-full">
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 top-[3.6rem] z-20 flex flex-col bg-bg lg:hidden">
          {nav}
          {footer}
        </div>
      )}
    </>
  );
}
