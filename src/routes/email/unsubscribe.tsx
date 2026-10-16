import { useEffect, useState } from "react";
import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { validateUnsubscribeToken } from "@/lib/unsubscribe.functions";
import { useServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import patterraLogo from "@/assets/patterra-logo.png";

const TITLE = "Unsubscribe — Patterra";
const DESCRIPTION = "Unsubscribe from Patterra emails.";
const CANONICAL_URL = "https://patterra.app/email/unsubscribe";

export const Route = createFileRoute("/email/unsubscribe")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: CANONICAL_URL },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: CANONICAL_URL }],
  }),
  server: {
    handlers: {
      POST: async ({ request }) => {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (!supabaseUrl || !supabaseServiceKey) {
          return Response.json({ error: "Server configuration error" }, { status: 500 });
        }

        const url = new URL(request.url);
        let token: string | null = url.searchParams.get("token");

        const contentType = request.headers.get("content-type") ?? "";
        if (contentType.includes("application/x-www-form-urlencoded")) {
          const formText = await request.text();
          const params = new URLSearchParams(formText);
          if (!params.get("List-Unsubscribe")) {
            const formToken = params.get("token");
            if (formToken) token = formToken;
          }
        } else {
          try {
            const body = (await request.json()) as { token?: string };
            if (body.token) token = body.token;
          } catch {
            // fall through
          }
        }

        if (!token) {
          return Response.json({ error: "Token is required" }, { status: 400 });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { data: tokenRecord, error: lookupError } = await supabase
          .from("email_unsubscribe_tokens")
          .select("*")
          .eq("token", token)
          .maybeSingle();

        if (lookupError || !tokenRecord) {
          return Response.json({ error: "Invalid or expired token" }, { status: 404 });
        }

        if (tokenRecord.used_at) {
          return Response.json({ success: false, reason: "already_unsubscribed" });
        }

        const { data: updated, error: updateError } = await supabase
          .from("email_unsubscribe_tokens")
          .update({ used_at: new Date().toISOString() })
          .eq("token", token)
          .is("used_at", null)
          .select()
          .maybeSingle();

        if (updateError) {
          console.error("Failed to mark token as used", { error: updateError, token });
          return Response.json({ error: "Failed to process unsubscribe" }, { status: 500 });
        }

        if (!updated) {
          return Response.json({ success: false, reason: "already_unsubscribed" });
        }

        const { error: suppressError } = await supabase
          .from("suppressed_emails")
          .upsert({ email: tokenRecord.email.toLowerCase(), reason: "unsubscribe" }, { onConflict: "email" });

        if (suppressError) {
          console.error("Failed to suppress email", { error: suppressError });
          return Response.json({ error: "Failed to process unsubscribe" }, { status: 500 });
        }

        return Response.json({ success: true });
      },
    },
  },
  component: UnsubscribePage,
});

function UnsubscribePage() {
  const { t } = useI18n();
  const search = useSearch({ from: "/email/unsubscribe" }) as { token?: string };
  const token = search.token ?? "";
  const validate = useServerFn(validateUnsubscribeToken);

  const [state, setState] = useState<"checking" | "confirm" | "already" | "invalid" | "success" | "error">(
    "checking"
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setState("invalid");
      return;
    }
    validate({ data: { token } })
      .then((res) => {
        if (res.valid) setState("confirm");
        else if (res.reason === "already_unsubscribed") setState("already");
        else setState("invalid");
      })
      .catch(() => setState("invalid"));
  }, [token, validate]);

  const confirm = async () => {
    if (!token) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/email/unsubscribe?token=${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; reason?: string };
      if (res.ok && data.success) {
        setState("success");
      } else if (data.reason === "already_unsubscribed") {
        setState("already");
      } else {
        setState("error");
      }
    } catch {
      setState("error");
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
          {t.unsubscribe.title}
        </h1>

        <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
          {state === "checking" && <p className="text-muted-foreground">{t.unsubscribe.checking}</p>}

          {state === "invalid" && <p className="text-muted-foreground">{t.unsubscribe.invalidToken}</p>}

          {state === "already" && <p className="text-muted-foreground">{t.unsubscribe.alreadyUnsubscribed}</p>}

          {state === "confirm" && (
            <>
              <h2 className="font-serif text-xl font-semibold">{t.unsubscribe.confirmTitle}</h2>
              <p className="mt-2 text-muted-foreground">{t.unsubscribe.confirmBody}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  onClick={confirm}
                  disabled={submitting}
                  className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {submitting ? t.contact.sending : t.unsubscribe.confirmButton}
                </Button>
                <Link
                  to="/"
                  className="inline-flex items-center justify-center rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-muted"
                >
                  {t.unsubscribe.cancelButton}
                </Link>
              </div>
            </>
          )}

          {state === "success" && (
            <>
              <h2 className="font-serif text-xl font-semibold">{t.unsubscribe.successTitle}</h2>
              <p className="mt-2 text-muted-foreground">{t.unsubscribe.successBody}</p>
            </>
          )}

          {state === "error" && (
            <>
              <h2 className="font-serif text-xl font-semibold">{t.unsubscribe.errorTitle}</h2>
              <p className="mt-2 text-muted-foreground">{t.unsubscribe.errorBody}</p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
