import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSubscription } from "@/hooks/use-subscription";

export const Route = createFileRoute("/billing/return")({
  head: () => ({
    meta: [
      { title: "Subscription confirmation — Patterra" },
      { name: "description", content: "Check your Patterra Premium subscription activation and return to your knitting chart." },
      { property: "og:title", content: "Subscription confirmation — Patterra" },
      { property: "og:description", content: "Check your Patterra Premium subscription activation and return to your knitting chart." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { session_id?: string } => ({
    session_id: typeof search.session_id === "string" ? search.session_id : undefined,
  }),
  component: BillingReturn,
});

function BillingReturn() {
  const { session_id } = Route.useSearch();
  const { isPremium, refresh } = useSubscription();
  const [waited, setWaited] = useState(0);

  useEffect(() => {
    if (isPremium) return;
    const id = setInterval(() => {
      void refresh();
      setWaited((w) => w + 1);
    }, 1500);
    return () => clearInterval(id);
  }, [isPremium, refresh]);

  const stillWaiting = !isPremium && waited < 8;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="max-w-md rounded-2xl border border-border/60 bg-card/60 p-8 text-center shadow-[var(--shadow-soft)]">
        {stillWaiting ? (
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
        ) : (
          <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
        )}
        <h1 className="mt-4 font-display text-2xl font-semibold">
          {isPremium ? "You're Premium!" : "Thanks for upgrading!"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isPremium
            ? "Your subscription is active. Enjoy unlimited saves."
            : stillWaiting
              ? "Activating your subscription…"
              : "Activation is taking a moment. It will appear shortly."}
        </p>
        {session_id && (
          <p className="mt-2 text-xs text-muted-foreground/70">Session: {session_id}</p>
        )}
        <Link to="/">
          <Button className="mt-6 rounded-full">Back to editor</Button>
        </Link>
      </div>
    </div>
  );
}
