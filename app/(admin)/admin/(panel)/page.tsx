import Link from "next/link";
import { AlertTriangle, Award, BriefcaseBusiness, CheckCircle2, FolderKanban, Inbox, Plus, Sparkles, XCircle } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { emailConfigured } from "@/lib/email";
import { siteUrl } from "@/lib/env";
import { hasServiceRole } from "@/lib/supabase/service";

export const metadata = { title: "Vue d'ensemble" };

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  const count = async (table: string) => (await supabase.from(table).select("*", { count: "exact", head: true })).count ?? 0;
  const [projects, experiences, skills, certs, messages, unread, failed, recent, profile] = await Promise.all([
    count("projects"),
    count("experiences"),
    count("skills"),
    count("certifications"),
    count("messages"),
    supabase.from("messages").select("id", { count: "exact", head: true }).eq("is_read", false).then((r) => r.count ?? 0),
    supabase.from("messages").select("id", { count: "exact", head: true }).in("email_status", ["failed", "skipped"]).then((r) => r.count ?? 0),
    supabase.from("messages").select("id,name,subject,created_at,is_read").order("created_at", { ascending: false }).limit(5),
    supabase.from("profile").select("id").eq("id", 1).maybeSingle(),
  ]);

  const stats = [
    { label: "Projets", value: projects, icon: FolderKanban, href: "/admin/projects" },
    { label: "Expériences", value: experiences, icon: BriefcaseBusiness, href: "/admin/experiences" },
    { label: "Compétences", value: skills, icon: Sparkles, href: "/admin/skills" },
    { label: "Distinctions & certifs", value: certs, icon: Award, href: "/admin/certifications" },
    { label: "Messages reçus", value: messages, icon: Inbox, href: "/admin/inbox", note: unread ? `${unread} non lu${unread > 1 ? "s" : ""}` : "tout est lu" },
  ];

  const checks = [
    { ok: !!profile.data, label: "Contenu initial en base", help: "Sinon exécutez supabase/seed.sql : le site public affiche l'aperçu du CV, pas la base." },
    { ok: hasServiceRole(), label: "Clé serveur Supabase (SUPABASE_SERVICE_ROLE_KEY)", help: "Nécessaire pour enregistrer les messages du formulaire de contact." },
    { ok: emailConfigured(), label: "Envoi d'email (RESEND_API_KEY)", help: "Sans elle, les messages sont enregistrés mais aucun email n'est envoyé." },
  ];

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-bold">Vue d&apos;ensemble</h1>
        <p className="mt-2 text-sm text-muted">
          Site public : <a className="text-accent underline" href={`${siteUrl()}/fr`} target="_blank" rel="noopener noreferrer">{siteUrl()}</a>
        </p>
      </header>

      <section aria-label="Statistiques" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="glass group rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-accent/50">
            <s.icon size={20} className="text-accent" />
            <p className="mt-3 font-display text-3xl font-bold">{s.value}</p>
            <p className="text-sm text-muted">{s.label}</p>
            {s.note && <p className="mt-1 text-xs text-accent">{s.note}</p>}
          </Link>
        ))}
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="recent">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="recent" className="text-xl font-semibold">Derniers messages</h2>
            <Link href="/admin/inbox" className="text-sm text-accent hover:underline">Tout voir</Link>
          </div>
          {recent.data?.length ? (
            <ul className="space-y-2.5">
              {recent.data.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/inbox?id=${m.id}`} className="glass flex items-center gap-3 rounded-2xl p-4 transition hover:border-accent/50">
                    <span aria-hidden className={`h-2.5 w-2.5 shrink-0 rounded-full ${m.is_read ? "bg-line" : "bg-accent"}`} />
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-sm ${m.is_read ? "" : "font-semibold"}`}>{m.subject}</span>
                      <span className="block truncate text-xs text-muted">{m.name}</span>
                    </span>
                    <time className="shrink-0 text-xs text-muted" dateTime={m.created_at}>
                      {new Date(m.created_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="glass rounded-2xl p-6 text-sm text-muted">Aucun message pour le moment.</p>
          )}
        </section>

        <div className="space-y-8">
          <section aria-labelledby="quick">
            <h2 id="quick" className="mb-4 text-xl font-semibold">Actions rapides</h2>
            <div className="grid gap-2.5">
              {[
                ["/admin/projects", "Ajouter un projet"],
                ["/admin/experiences", "Ajouter une expérience"],
                ["/admin/skills", "Ajouter une compétence"],
                ["/admin/profile", "Mettre à jour mon profil / CV"],
              ].map(([href, label]) => (
                <Link key={href} href={href} className="glass flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition hover:border-accent/50">
                  <Plus size={16} className="text-accent" /> {label}
                </Link>
              ))}
            </div>
          </section>

          <section aria-labelledby="health">
            <h2 id="health" className="mb-4 text-xl font-semibold">État de la configuration</h2>
            <ul className="space-y-2.5">
              {checks.map((c) => (
                <li key={c.label} className="glass rounded-xl p-4 text-sm">
                  <p className="flex items-center gap-2 font-medium">
                    {c.ok ? <CheckCircle2 size={17} className="text-emerald-400" /> : <XCircle size={17} className="text-amber-300" />} {c.label}
                  </p>
                  {!c.ok && <p className="mt-1.5 text-xs text-muted">{c.help}</p>}
                </li>
              ))}
              {failed > 0 && (
                <li className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm">
                  <p className="flex items-center gap-2 font-medium text-amber-200">
                    <AlertTriangle size={17} /> {failed} message{failed > 1 ? "s" : ""} sans notification email
                  </p>
                  <Link href="/admin/inbox?filter=failed" className="mt-1 inline-block text-xs text-accent underline">Voir et renvoyer</Link>
                </li>
              )}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
