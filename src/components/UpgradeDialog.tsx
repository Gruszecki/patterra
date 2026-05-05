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

type Plan = "premium_monthly" | "premium_yearly";

const BULLETS = [
  "Unlimited saved patterns",
  "All editing tools and exports",
  "Priority access to new features",
  "Cancel anytime",
];

export function UpgradeDialog({ open, onOpenChange, reason }: Props) {
  const [plan, setPlan] = useState<Plan>("premium_yearly");
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const handleClose = (o: boolean) => {
    if (!o) setCheckoutOpen(false);
    onOpenChange(o);
  };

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
            <StripeEmbeddedCheckout priceId={plan} />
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

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPlan("premium_monthly")}
                className={`rounded-2xl border p-4 text-left transition-colors ${
                  plan === "premium_monthly"
                    ? "border-primary bg-primary/5"
                    : "border-border/60 hover:border-primary/40"
                }`}
              >
                <div className="text-sm font-medium">Monthly</div>
                <div className="mt-1 text-2xl font-semibold">$3.99</div>
                <div className="text-xs text-muted-foreground">per month</div>
              </button>
              <button
                type="button"
                onClick={() => setPlan("premium_yearly")}
                className={`relative rounded-2xl border p-4 text-left transition-colors ${
                  plan === "premium_yearly"
                    ? "border-primary bg-primary/5"
                    : "border-border/60 hover:border-primary/40"
                }`}
              >
                <span className="absolute right-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] uppercase tracking-wider text-primary-foreground">
                  Save 18%
                </span>
                <div className="text-sm font-medium">Yearly</div>
                <div className="mt-1 text-2xl font-semibold">$39.00</div>
                <div className="text-xs text-muted-foreground">per year</div>
              </button>
            </div>

            <Button className="w-full rounded-full" size="lg" onClick={() => setCheckoutOpen(true)}>
              Continue to payment
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
