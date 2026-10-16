import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/hooks/use-i18n";
import patterraLogo from "@/assets/patterra-logo.png";

const TITLE = "Contact us — Patterra";
const DESCRIPTION = "Get in touch with Patterra. Questions, feedback, or support — we're here to help.";
const CANONICAL_URL = "https://patterra.app/contact";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: CANONICAL_URL },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: CANONICAL_URL }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { t } = useI18n();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = t.contact.requiredError;
    if (!form.email.trim()) {
      next.email = t.contact.requiredError;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = t.contact.invalidEmail;
    }
    if (!form.subject.trim()) next.subject = t.contact.requiredError;
    if (!form.message.trim()) next.message = t.contact.requiredError;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setStatus("idle");
    setErrorMsg("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || t.contact.sendError);
      } else {
        setStatus("success");
        setForm({ name: "", email: "", subject: "", message: "" });
      }
    } catch {
      setStatus("error");
      setErrorMsg(t.contact.sendError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-xl px-6 py-16">
        <nav className="mb-8 flex items-center gap-3 text-sm">
          <img src={patterraLogo} alt="Patterra" className="h-8 w-8 object-contain" />
          <Link to="/" className="text-primary hover:underline">
            ← Patterra
          </Link>
        </nav>

        <h1 className="font-serif text-3xl font-semibold tracking-tight md:text-4xl">
          {t.contact.title}
        </h1>
        <p className="mt-3 text-muted-foreground">{t.contact.metaDescription}</p>

        {status === "success" ? (
          <div className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
            <h2 className="font-serif text-xl font-semibold">{t.contact.successTitle}</h2>
            <p className="mt-2 text-muted-foreground">{t.contact.successBody}</p>
            <div className="mt-6">
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Back to Patterra
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
            <div>
              <Label htmlFor="name">{t.contact.nameLabel}</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder={t.contact.namePlaceholder}
                disabled={submitting}
                aria-invalid={!!errors.name}
              />
              {errors.name ? <p className="mt-1 text-xs text-destructive">{errors.name}</p> : null}
            </div>

            <div>
              <Label htmlFor="email">{t.contact.emailLabel}</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
                disabled={submitting}
                aria-invalid={!!errors.email}
              />
              {errors.email ? <p className="mt-1 text-xs text-destructive">{errors.email}</p> : null}
            </div>

            <div>
              <Label htmlFor="subject">{t.contact.subjectLabel}</Label>
              <Input
                id="subject"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                placeholder={t.contact.subjectPlaceholder}
                disabled={submitting}
                aria-invalid={!!errors.subject}
              />
              {errors.subject ? <p className="mt-1 text-xs text-destructive">{errors.subject}</p> : null}
            </div>

            <div>
              <Label htmlFor="message">{t.contact.messageLabel}</Label>
              <Textarea
                id="message"
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                placeholder={t.contact.messagePlaceholder}
                rows={6}
                disabled={submitting}
                aria-invalid={!!errors.message}
              />
              {errors.message ? <p className="mt-1 text-xs text-destructive">{errors.message}</p> : null}
            </div>

            {status === "error" ? (
              <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{errorMsg}</p>
            ) : null}

            <Button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {submitting ? t.contact.sending : t.contact.send}
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
