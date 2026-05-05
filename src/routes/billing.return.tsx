import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/billing/return")({
  validateSearch: (search: Record<string, unknown>): { session_id?: string } => ({
    session_id: typeof search.session_id === "string" ? search.session_id : undefined,
  }),
  component: BillingReturn,
});

function BillingReturn() {
  const { session_id } = Route.useSearch();

  useEffect(() => {
    // Subscription will be reflected via webhook + realtime
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="max-w-md rounded-2xl border border-border/60 bg-card/60 p-8 text-center shadow-[var(--shadow-soft)]">
        <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 font-display text-2xl font-semibold">Thanks for upgrading!</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your Premium subscription is being activated. You can return to the editor now.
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
