import { useEffect, useState } from "react";
import { Mail, Loader2, Send } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/hooks/use-i18n";
import { track } from "@/lib/analytics";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ContactDialog({ open, onOpenChange }: Props) {
  const { t } = useI18n();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (open) track("contact_open");
  }, [open]);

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

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      // Reset form when closing so it feels fresh next time.
      setStatus("idle");
      setErrors({});
      setErrorMsg("");
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <Mail className="h-4 w-4" />
            {t.contact.title}
          </DialogTitle>
          <DialogDescription>{t.contact.metaDescription}</DialogDescription>
        </DialogHeader>

        {status === "success" ? (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
            <h2 className="font-serif text-xl font-semibold">{t.contact.successTitle}</h2>
            <p className="mt-2 text-muted-foreground">{t.contact.successBody}</p>
            <div className="mt-6">
              <Button
                onClick={() => handleOpenChange(false)}
                className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {t.contact.bannerCta}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="contact-name">{t.contact.nameLabel}</Label>
                <Input
                  id="contact-name"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder={t.contact.namePlaceholder}
                  disabled={submitting}
                  aria-invalid={!!errors.name}
                />
                {errors.name ? (
                  <p className="mt-1 text-xs text-destructive">{errors.name}</p>
                ) : null}
              </div>

              <div>
                <Label htmlFor="contact-email">{t.contact.emailLabel}</Label>
                <Input
                  id="contact-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                  disabled={submitting}
                  aria-invalid={!!errors.email}
                />
                {errors.email ? (
                  <p className="mt-1 text-xs text-destructive">{errors.email}</p>
                ) : null}
              </div>
            </div>

            <div>
              <Label htmlFor="contact-subject">{t.contact.subjectLabel}</Label>
              <Input
                id="contact-subject"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                placeholder={t.contact.subjectPlaceholder}
                disabled={submitting}
                aria-invalid={!!errors.subject}
              />
              {errors.subject ? (
                <p className="mt-1 text-xs text-destructive">{errors.subject}</p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="contact-message">{t.contact.messageLabel}</Label>
              <Textarea
                id="contact-message"
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                placeholder={t.contact.messagePlaceholder}
                rows={5}
                disabled={submitting}
                aria-invalid={!!errors.message}
              />
              {errors.message ? (
                <p className="mt-1 text-xs text-destructive">{errors.message}</p>
              ) : null}
            </div>

            {status === "error" ? (
              <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{errorMsg}</p>
            ) : null}

            <DialogFooter>
              <Button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-primary text-primary-foreground hover:bg-primary/90 sm:w-auto"
              >
                {submitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                {submitting ? t.contact.sending : t.contact.send}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
