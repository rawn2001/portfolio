"use client";
import { CheckCircle2, Loader2, Send, TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { EMAIL_RE, LIMITS, type ContactResponse } from "@/lib/contact-schema";
import type { Dict } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

type Status = "idle" | "sending" | "success" | "error";
type Fields = "name" | "email" | "company" | "subject" | "message";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, o: { sitekey: string; callback: (t: string) => void; "expired-callback": () => void; theme?: string }) => string;
      reset: (id?: string) => void;
    };
  }
}

export function ContactForm({ lang, d, turnstileSiteKey }: { lang: Lang; d: Dict; turnstileSiteKey?: string }) {
  const t = d.contact;
  const [status, setStatus] = useState<Status>("idle");
  const [notified, setNotified] = useState(true);
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({});
  const [banner, setBanner] = useState("");
  const startedAt = useRef(0);
  const token = useRef("");
  const captcha = useRef("");
  const formRef = useRef<HTMLFormElement>(null);
  const tsBox = useRef<HTMLDivElement>(null);
  const tsId = useRef<string | undefined>(undefined);

  function freshSession() {
    startedAt.current = Date.now();
    token.current = crypto.randomUUID();
  }
  useEffect(freshSession, []);

  useEffect(() => {
    if (!turnstileSiteKey) return;
    const render = () => {
      if (tsBox.current && window.turnstile && tsId.current === undefined) {
        tsId.current = window.turnstile.render(tsBox.current, {
          sitekey: turnstileSiteKey,
          theme: document.documentElement.dataset.theme === "light" ? "light" : "dark",
          callback: (tk) => (captcha.current = tk),
          "expired-callback": () => (captcha.current = ""),
        });
      }
    };
    if (window.turnstile) {
      render();
      return;
    }
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = render;
    document.head.appendChild(s);
  }, [turnstileSiteKey]);

  function validate(v: Record<Fields, string>) {
    const e: Partial<Record<Fields, string>> = {};
    const check = (k: Fields, min: number, max: number, req = true) => {
      const val = v[k].trim();
      if (!val) {
        if (req) e[k] = t.required;
      }
      else if (val.length < min) e[k] = t.tooShort;
      else if (val.length > max) e[k] = t.tooLong;
    };
    check("name", LIMITS.name.min, LIMITS.name.max);
    check("subject", LIMITS.subject.min, LIMITS.subject.max);
    check("message", LIMITS.message.min, LIMITS.message.max);
    check("company", 0, LIMITS.company.max, false);
    if (!v.email.trim()) e.email = t.required;
    else if (!EMAIL_RE.test(v.email.trim()) || v.email.length > LIMITS.email.max) e.email = t.invalidEmail;
    return e;
  }

  async function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (status === "sending") return; // prevents double submissions
    const fd = new FormData(ev.currentTarget);
    const values = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      company: String(fd.get("company") ?? ""),
      subject: String(fd.get("subject") ?? ""),
      message: String(fd.get("message") ?? ""),
    };
    const e = validate(values);
    setErrors(e);
    setBanner("");
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (turnstileSiteKey && !captcha.current) {
      setStatus("error");
      setBanner(t.captcha);
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          lang,
          token: token.current,
          elapsedMs: Date.now() - startedAt.current,
          website: String(fd.get("website") ?? ""),
          captcha: captcha.current || undefined,
        }),
      });
      const data = (await res.json().catch(() => null)) as ContactResponse | null;
      if (res.ok && data?.ok) {
        setNotified(data.notified !== false);
        setStatus("success");
        formRef.current?.reset();
        return;
      }
      setStatus("error");
      if (data?.code === "validation" && data.fields?.length) {
        const fe: Partial<Record<Fields, string>> = {};
        data.fields.forEach((f) => ((fe as Record<string, string>)[f] = f === "email" ? t.invalidEmail : t.invalid));
        setErrors(fe);
      }
      setBanner(
        data?.code === "rate_limited"
          ? t.errorRate
          : data?.code === "too_fast"
            ? t.errorTooFast
            : data?.code === "unavailable"
              ? t.errorUnavailable
              : data?.code === "captcha"
                ? t.captcha
                : t.errorGeneric,
      );
      if (turnstileSiteKey) {
        window.turnstile?.reset(tsId.current);
        captcha.current = "";
      }
    } catch {
      setStatus("error");
      setBanner(t.errorNetwork);
    }
  }

  function reset() {
    freshSession();
    setStatus("idle");
    setErrors({});
    setBanner("");
  }

  if (status === "success") {
    return (
      <div role="status" className="glass flex min-h-[26rem] flex-col items-center justify-center rounded-3xl p-10 text-center">
        <CheckCircle2 size={48} className="text-emerald-400" />
        <p className="mt-5 max-w-sm text-lg leading-relaxed">{notified ? t.success : t.successSaved}</p>
        <button type="button" onClick={reset} className="btn btn-ghost mt-8">
          {t.again}
        </button>
      </div>
    );
  }

  const field = (name: Fields, label: string, opts: { type?: string; textarea?: boolean; optional?: boolean; autoComplete?: string } = {}) => {
    const err = errors[name];
    const id = `cf-${name}`;
    const common = {
      id,
      name,
      "aria-invalid": err ? true : undefined,
      "aria-describedby": err ? `${id}-err` : undefined,
      className: "input",
      disabled: status === "sending",
      autoComplete: opts.autoComplete,
      required: !opts.optional,
    } as const;
    return (
      <div>
        <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between text-sm font-medium">
          <span>{label}</span>
          {opts.optional && <span className="text-xs font-normal text-muted">{t.optional}</span>}
        </label>
        {opts.textarea ? (
          <textarea {...common} rows={6} maxLength={LIMITS.message.max + 200} className="input resize-y" />
        ) : (
          <input {...common} type={opts.type ?? "text"} maxLength={300} />
        )}
        {err && (
          <p id={`${id}-err`} className="mt-1.5 text-xs text-red-400">
            {err}
          </p>
        )}
      </div>
    );
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="glass space-y-5 rounded-3xl p-6 sm:p-8" aria-labelledby="contact-form-title">
      <h3 id="contact-form-title" className="font-display text-xl font-semibold">
        {t.formTitle}
      </h3>
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", t.name, { autoComplete: "name" })}
        {field("email", t.emailField, { type: "email", autoComplete: "email" })}
      </div>
      {field("company", t.company, { optional: true, autoComplete: "organization" })}
      {field("subject", t.subject)}
      {field("message", t.message, { textarea: true })}

      {/* Honeypot: hidden from humans and assistive tech, bots fill it */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {turnstileSiteKey && <div ref={tsBox} />}

      {banner && (
        <p role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-300">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" /> {banner}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-muted">{t.privacy}</p>
        <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
          {status === "sending" ? (
            <>
              <Loader2 size={18} className="animate-spin" /> {t.sending}
            </>
          ) : (
            <>
              <Send size={18} /> {t.send}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
