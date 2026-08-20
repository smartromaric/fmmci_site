"use client";

/**
 * Le formulaire. Ses états d'échec sont honnêtes : tant que la réception n'est
 * pas branchée, il le dit et renvoie vers le canal vérifiable. Jamais un faux
 * accusé d'envoi.
 */
import { useState } from "react";
import { useContent } from "@/components/site/Providers";
import { BRAND } from "@/lib/config";
import { DIVISION_SLUGS } from "@/lib/routes";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "not_configured" }
  | { kind: "error" };

export default function ContactForm() {
  const content = useContent();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [invalid, setInvalid] = useState<string[]>([]);
  const labels = content.contact.form;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values = {
      name: String(data.get("name") ?? "").trim(),
      organisation: String(data.get("organisation") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      subject: String(data.get("subject") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
    };

    const missing: string[] = [];
    if (!values.name) missing.push("name");
    if (!values.message) missing.push("message");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) missing.push("email");
    setInvalid(missing);
    if (missing.length > 0) return;

    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      if (response.status === 503) {
        setStatus({ kind: "not_configured" });
        return;
      }
      setStatus(response.ok ? { kind: "sent" } : { kind: "error" });
    } catch {
      setStatus({ kind: "error" });
    }
  }

  const field =
    "w-full border border-veil/15 bg-veil/[0.03] px-4 py-3 text-mist outline-none transition-colors placeholder:text-muted/60 focus:border-accent";

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="kicker mb-2 block text-muted">{labels.name}</span>
          <input
            name="name"
            type="text"
            autoComplete="name"
            aria-invalid={invalid.includes("name")}
            className={field}
          />
          {invalid.includes("name") ? (
            <span className="mt-2 block text-sm text-accent">{labels.required}</span>
          ) : null}
        </label>

        <label className="block">
          <span className="kicker mb-2 block text-muted">{labels.organisation}</span>
          <input name="organisation" type="text" autoComplete="organization" className={field} />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="kicker mb-2 block text-muted">{labels.email}</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            aria-invalid={invalid.includes("email")}
            className={field}
          />
          {invalid.includes("email") ? (
            <span className="mt-2 block text-sm text-accent">{labels.invalidEmail}</span>
          ) : null}
        </label>

        <label className="block">
          <span className="kicker mb-2 block text-muted">{labels.subject}</span>
          <select name="subject" defaultValue="" className={field}>
            <option value="">—</option>
            {DIVISION_SLUGS.map((slug) => (
              <option key={slug} value={content.divisions[slug].name}>
                {content.divisions[slug].name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="kicker mb-2 block text-muted">{labels.message}</span>
        <textarea
          name="message"
          rows={6}
          aria-invalid={invalid.includes("message")}
          className={`${field} resize-y`}
        />
        {invalid.includes("message") ? (
          <span className="mt-2 block text-sm text-accent">{labels.required}</span>
        ) : null}
      </label>

      <button
        type="submit"
        disabled={status.kind === "sending"}
        className="bg-accent px-6 py-4 font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {status.kind === "sending" ? labels.sending : labels.submit}
      </button>

      {/* Une région vivante : le résultat est annoncé, pas seulement affiché. */}
      <div aria-live="polite" data-testid="contact-status">
        {status.kind === "sent" ? (
          <p className="border border-veil/15 bg-veil/[0.04] p-5 text-sm leading-relaxed text-mist">
            {labels.success}
          </p>
        ) : null}

        {status.kind === "not_configured" ? (
          <div className="border border-dashed border-accent/50 bg-accent/[0.06] p-5">
            <p className="text-sm leading-relaxed text-mist">{labels.notConfigured}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">{labels.notConfiguredHint}</p>
            <a
              href={BRAND.social.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-4 inline-block border-b border-accent pb-1 text-sm text-accent"
            >
              LinkedIn — {BRAND.name}
            </a>
          </div>
        ) : null}

        {status.kind === "error" ? (
          <p className="border border-accent/50 bg-accent/[0.06] p-5 text-sm leading-relaxed text-mist">
            {labels.error}
          </p>
        ) : null}
      </div>
    </form>
  );
}
