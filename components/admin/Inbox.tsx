"use client";
import { ArrowLeft, Building2, Mail, MailCheck, MailOpen, MailWarning, RefreshCw, Search, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { deleteMessage, markMessage, retryNotification } from "@/app/(admin)/admin/actions";
import type { ContactMessage } from "@/lib/types";

type Filter = "all" | "unread" | "read" | "failed";
const fmt = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function Inbox({ messages }: { messages: ContactMessage[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [filter, setFilter] = useState<Filter>((params.get("filter") as Filter) || "all");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string | null>(params.get("id"));
  const [reads, setReads] = useState<Record<string, boolean>>({});
  const [gone, setGone] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const isRead = (m: ContactMessage) => reads[m.id] ?? m.is_read;
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return messages
      .filter((m) => !gone.has(m.id))
      .filter((m) => {
        if (filter === "unread") return !isRead(m);
        if (filter === "read") return isRead(m);
        if (filter === "failed") return m.email_status === "failed" || m.email_status === "skipped";
        return true;
      })
      .filter((m) => !needle || [m.name, m.email, m.company ?? "", m.subject, m.message].some((x) => x.toLowerCase().includes(needle)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, filter, q, reads, gone]);

  const current = messages.find((m) => m.id === selected && !gone.has(m.id)) ?? null;
  const unreadCount = messages.filter((m) => !gone.has(m.id) && !isRead(m)).length;

  function open(m: ContactMessage) {
    setSelected(m.id);
    setConfirm(false);
    setNote(null);
    if (!isRead(m)) {
      setReads((s) => ({ ...s, [m.id]: true }));
      start(async () => {
        await markMessage(m.id, true);
        router.refresh();
      });
    }
  }

  const tabs: [Filter, string][] = [
    ["all", "Tous"],
    ["unread", `Non lus${unreadCount ? ` (${unreadCount})` : ""}`],
    ["read", "Lus"],
    ["failed", "Email non envoyé"],
  ];

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-3xl font-bold">Messages</h1>
        <p className="mt-2 text-sm text-muted">Reçus via le formulaire de contact. Ils restent ici même si l&apos;email de notification échoue.</p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[22rem_1fr]">
        <section aria-label="Liste des messages" className={current ? "hidden lg:block" : ""}>
          <div className="relative mb-3">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher (nom, email, sujet…)" aria-label="Rechercher" className="input !pl-10" />
          </div>
          <div role="tablist" aria-label="Filtrer" className="mb-3 flex flex-wrap gap-1.5">
            {tabs.map(([k, label]) => (
              <button key={k} role="tab" type="button" aria-selected={filter === k} onClick={() => setFilter(k)} className={`rounded-full border px-3 py-1.5 text-xs transition ${filter === k ? "border-transparent bg-accent font-semibold" : "glass text-muted hover:text-fg"}`} style={filter === k ? { color: "var(--bg)" } : undefined}>
                {label}
              </button>
            ))}
          </div>
          {list.length === 0 ? (
            <p className="glass rounded-2xl p-6 text-center text-sm text-muted">{messages.length ? "Aucun message ne correspond." : "Aucun message pour le moment."}</p>
          ) : (
            <ul className="max-h-[70vh] space-y-2 overflow-y-auto pr-1">
              {list.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => open(m)} aria-current={selected === m.id ? "true" : undefined} className={`glass w-full rounded-2xl p-4 text-left transition hover:border-accent/50 ${selected === m.id ? "!border-accent" : ""}`}>
                    <div className="flex items-center gap-2">
                      <span aria-label={isRead(m) ? "lu" : "non lu"} className={`h-2.5 w-2.5 shrink-0 rounded-full ${isRead(m) ? "bg-line" : "bg-accent"}`} />
                      <span className={`min-w-0 flex-1 truncate text-sm ${isRead(m) ? "" : "font-semibold"}`}>{m.name}</span>
                      {(m.email_status === "failed" || m.email_status === "skipped") && <MailWarning size={15} className="shrink-0 text-amber-300" aria-label="email non envoyé" />}
                      <time dateTime={m.created_at} className="shrink-0 text-[0.7rem] text-muted">
                        {new Date(m.created_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                      </time>
                    </div>
                    <p className="mt-1 truncate text-sm">{m.subject}</p>
                    <p className="truncate text-xs text-muted">{m.message}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-label="Message" className={current ? "" : "hidden lg:block"}>
          {!current ? (
            <div className="glass grid min-h-[20rem] place-items-center rounded-3xl p-10 text-center text-muted">
              <div>
                <Mail size={34} className="mx-auto mb-3 opacity-60" />
                Sélectionnez un message pour le lire.
              </div>
            </div>
          ) : (
            <article className="glass rounded-3xl p-6 sm:p-8">
              <button type="button" onClick={() => setSelected(null)} className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-accent lg:hidden">
                <ArrowLeft size={16} /> Retour
              </button>
              <h2 className="text-2xl font-semibold leading-tight">{current.subject}</h2>
              <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-muted">De</dt>
                  <dd className="font-medium">{current.name}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-muted">Email</dt>
                  <dd>
                    <a className="text-accent hover:underline" href={`mailto:${current.email}?subject=${encodeURIComponent(`Re: ${current.subject}`)}`}>
                      {current.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-muted">Entreprise</dt>
                  <dd className="flex items-center gap-1.5">{current.company ? <><Building2 size={14} /> {current.company}</> : "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-muted">Reçu le</dt>
                  <dd>{fmt(current.created_at)}{current.lang ? ` · site ${current.lang.toUpperCase()}` : ""}</dd>
                </div>
              </dl>
              <div className="mt-6 whitespace-pre-wrap rounded-2xl border border-line bg-surface p-5 text-[0.95rem] leading-relaxed">{current.message}</div>

              <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
                {current.email_status === "sent" ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-400"><MailCheck size={16} /> Notification email envoyée</span>
                ) : (
                  <span className="inline-flex flex-1 flex-wrap items-center gap-2 text-amber-300">
                    <MailWarning size={16} /> {current.email_status === "skipped" ? "Email non configuré : aucune notification envoyée" : "Échec de la notification email"}
                    <button
                      type="button"
                      disabled={pending}
                      className="btn btn-ghost !px-3 !py-1.5 !text-xs"
                      onClick={() =>
                        start(async () => {
                          const r = await retryNotification(current.id);
                          setNote({ ok: r.ok, text: r.ok ? "Notification envoyée." : (r.error ?? "Échec") });
                          router.refresh();
                        })
                      }
                    >
                      <RefreshCw size={13} /> Renvoyer
                    </button>
                  </span>
                )}
              </div>
              {current.email_error && current.email_status !== "sent" && <p className="mt-2 break-words text-xs text-muted">{current.email_error}</p>}
              {note && <p role="status" className={`mt-2 text-xs ${note.ok ? "text-emerald-400" : "text-red-300"}`}>{note.text}</p>}

              <div className="mt-7 flex flex-wrap gap-3 border-t border-line pt-5">
                <a className="btn btn-primary !py-2.5" href={`mailto:${current.email}?subject=${encodeURIComponent(`Re: ${current.subject}`)}`}>
                  <Mail size={16} /> Répondre
                </a>
                <button
                  type="button"
                  className="btn btn-ghost !py-2.5"
                  disabled={pending}
                  onClick={() => {
                    const next = !isRead(current);
                    setReads((s) => ({ ...s, [current.id]: next }));
                    start(async () => {
                      await markMessage(current.id, next);
                      router.refresh();
                    });
                  }}
                >
                  {isRead(current) ? <><Mail size={16} /> Marquer non lu</> : <><MailOpen size={16} /> Marquer lu</>}
                </button>
                {confirm ? (
                  <button
                    type="button"
                    className="btn !bg-red-500/20 !py-2.5 text-red-300"
                    disabled={pending}
                    onBlur={() => setConfirm(false)}
                    autoFocus
                    onClick={() =>
                      start(async () => {
                        const r = await deleteMessage(current.id);
                        if (r.ok) {
                          setGone((s) => new Set(s).add(current.id));
                          setSelected(null);
                        } else setNote({ ok: false, text: r.error ?? "Échec" });
                        setConfirm(false);
                        router.refresh();
                      })
                    }
                  >
                    <Trash2 size={16} /> Confirmer la suppression
                  </button>
                ) : (
                  <button type="button" className="btn btn-ghost !py-2.5 hover:!text-red-300" onClick={() => setConfirm(true)}>
                    <Trash2 size={16} /> Supprimer
                  </button>
                )}
              </div>
            </article>
          )}
        </section>
      </div>
    </div>
  );
}
