import { useState } from "react";
import { Sparkles, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { StripeEmbeddedCheckout } from "@/components/StripeEmbeddedCheckout";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason?: string;
}

type Currency = "usd" | "pln";
type Interval = "monthly" | "yearly";

const BULLETS = [
  "Unlimited saved patterns",
  "All editing tools and exports",
  "Pay with card, Google Pay, Apple Pay" + " or BLIK (PLN)",
  "Cancel anytime",
];

const PRICES: Record<Currency, Record<Interval, { priceId: string; label: string; sub: string }>> = {
  usd: {
    monthly: { priceId: "premium_monthly", label: "$3.99", sub: "per month" },
    yearly: { priceId: "premium_yearly", label: "$39.00", sub: "per year" },
  },
  pln: {
    monthly: { priceId: "premium_monthly_pln", label: "17 zł", sub: "miesięcznie" },
    yearly: { priceId: "premium_yearly_pln", label: "169 zł", sub: "rocznie" },
  },
};

export function UpgradeDialog({ open, onOpenChange, reason }: Props) {
  const [currency, setCurrency] = useState<Currency>("usd");
  const [interval, setInterval] = useState<Interval>("yearly");
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const handleClose = (o: boolean) => {
    if (!o) setCheckoutOpen(false);
    onOpenChange(o);
  };

  const selected = PRICES[currency][interval];

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2 text-xl">
            <Sparkles className="h-5 w-5 text-primary" />
            Upgrade to Premium
          </DialogTitle>
          <DialogDescription>
            {reason ?? "Unlock unlimited saved patterns and more."}
          </DialogDescription>
        </DialogHeader>

        {checkoutOpen ? (
          <div className="min-h-[480px]">
            <StripeEmbeddedCheckout priceId={selected.priceId} />
          </div>
        ) : (
          <div className="space-y-4">
            <ul className="space-y-2 text-sm">
              {BULLETS.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-end gap-1 rounded-full border border-border/60 p-1 w-fit ml-auto text-xs">
              {(["usd", "pln"] as Currency[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`rounded-full px-3 py-1 uppercase tracking-wider transition-colors ${
                    currency === c ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setInterval("monthly")}
                className={`rounded-2xl border p-4 text-left transition-colors ${
                  interval === "monthly"
                    ? "border-primary bg-primary/5"
                    : "border-border/60 hover:border-primary/40"
                }`}
              >
                <div className="text-sm font-medium">Monthly</div>
                <div className="mt-1 text-2xl font-semibold">{PRICES[currency].monthly.label}</div>
                <div className="text-xs text-muted-foreground">{PRICES[currency].monthly.sub}</div>
              </button>
              <button
                type="button"
                onClick={() => setInterval("yearly")}
                className={`relative rounded-2xl border p-4 text-left transition-colors ${
                  interval === "yearly"
                    ? "border-primary bg-primary/5"
                    : "border-border/60 hover:border-primary/40"
                }`}
              >
                <span className="absolute right-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] uppercase tracking-wider text-primary-foreground">
                  Save 18%
                </span>
                <div className="text-sm font-medium">Yearly</div>
                <div className="mt-1 text-2xl font-semibold">{PRICES[currency].yearly.label}</div>
                <div className="text-xs text-muted-foreground">{PRICES[currency].yearly.sub}</div>
              </button>
            </div>

            {currency === "pln" && (
              <p className="text-xs text-muted-foreground">
                BLIK is available when paying in PLN.
              </p>
            )}

            <Button className="w-full rounded-full" size="lg" onClick={() => setCheckoutOpen(true)}>
              Continue to payment
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
