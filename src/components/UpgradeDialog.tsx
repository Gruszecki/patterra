import { useState, useMemo } from "react";
import { Sparkles, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StripeEmbeddedCheckout } from "@/components/StripeEmbeddedCheckout";
import { getStripeEnvironment } from "@/lib/stripe";
import { createCheckoutSession } from "@/lib/subscription.functions";
import { useI18n } from "@/hooks/use-i18n";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason?: string;
}

type Currency = "usd" | "eur" | "gbp" | "cad" | "aud" | "pln" | "sek" | "nok" | "dkk";
type Interval = "monthly" | "yearly";


type PriceInfo = { monthly: number; yearly: number; symbol: string; suffix?: boolean; label: string };

// Live amounts in minor units. Test/sandbox amounts are forced lower below.
const CURRENCIES: Record<Currency, PriceInfo> = {
  usd: { monthly: 399, yearly: 3900, symbol: "$", label: "USD" },
  eur: { monthly: 399, yearly: 3900, symbol: "€", label: "EUR" },
  gbp: { monthly: 349, yearly: 3400, symbol: "£", label: "GBP" },
  cad: { monthly: 549, yearly: 5400, symbol: "C$", label: "CAD" },
  aud: { monthly: 599, yearly: 5900, symbol: "A$", label: "AUD" },
  pln: { monthly: 1699, yearly: 16900, symbol: "zł", suffix: true, label: "PLN" },
  sek: { monthly: 3900, yearly: 38900, symbol: "kr", suffix: true, label: "SEK" },
  nok: { monthly: 4400, yearly: 43900, symbol: "kr", suffix: true, label: "NOK" },
  dkk: { monthly: 2900, yearly: 28900, symbol: "kr", suffix: true, label: "DKK" },
};

const TEST_AMOUNTS: Record<Currency, { monthly: number; yearly: number }> = {
  usd: { monthly: 10, yearly: 100 },
  eur: { monthly: 50, yearly: 100 },
  gbp: { monthly: 50, yearly: 100 },
  cad: { monthly: 50, yearly: 100 },
  aud: { monthly: 50, yearly: 100 },
  pln: { monthly: 200, yearly: 400 },
  sek: { monthly: 300, yearly: 600 },
  nok: { monthly: 300, yearly: 600 },
  dkk: { monthly: 250, yearly: 500 },
};

function detectDefaultCurrency(): Currency {
  if (typeof navigator === "undefined") return "usd";
  const lang = (navigator.language || "en-US").toLowerCase();
  const region = lang.split("-")[1];
  const map: Record<string, Currency> = {
    us: "usd", gb: "gbp", uk: "gbp", ie: "eur", de: "eur", fr: "eur", es: "eur",
    it: "eur", nl: "eur", pt: "eur", at: "eur", be: "eur", fi: "eur", gr: "eur",
    pl: "pln", ca: "cad", au: "aud", se: "sek", no: "nok", dk: "dkk",
  };
  if (region && map[region]) return map[region];
  if (lang.startsWith("pl")) return "pln";
  if (lang.startsWith("tr")) return "try";
  if (lang.startsWith("de") || lang.startsWith("fr") || lang.startsWith("es") || lang.startsWith("it")) return "eur";
  return "usd";
}

function formatPrice(currency: Currency, amount: number): string {
  const info = CURRENCIES[currency];
  const major = amount / 100;
  const str = Number.isInteger(major) ? major.toFixed(2) : major.toFixed(2);
  return info.suffix ? `${str} ${info.symbol}` : `${info.symbol}${str}`;
}

export function UpgradeDialog({ open, onOpenChange, reason }: Props) {
  const { t } = useI18n();
  const [currency, setCurrency] = useState<Currency>(() => detectDefaultCurrency());
  const [interval, setInterval] = useState<Interval>("yearly");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const isSandbox = getStripeEnvironment() === "sandbox";

  const handleClose = (o: boolean) => {
    if (!o) setCheckoutOpen(false);
    onOpenChange(o);
  };

  const { monthlyAmount, yearlyAmount, priceId } = useMemo(() => {
    const amounts = isSandbox ? TEST_AMOUNTS[currency] : CURRENCIES[currency];
    const suffix = isSandbox ? "_test" : "";
    return {
      monthlyAmount: amounts.monthly,
      yearlyAmount: amounts.yearly,
      priceId: `premium_${interval}_${currency}${suffix}`,
    };
  }, [currency, interval, isSandbox]);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2 text-xl">
            <Sparkles className="h-5 w-5 text-primary" />
            {t.upgrade.title}
          </DialogTitle>
          <DialogDescription>
            {reason ?? t.upgrade.defaultReason}
          </DialogDescription>
        </DialogHeader>

        {checkoutOpen ? (
          <div className="min-h-[480px]">
            <StripeEmbeddedCheckout priceId={priceId} />
          </div>
        ) : (
          <div className="space-y-4">
            <ul className="space-y-2 text-sm">
              {t.upgrade.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-end">
              <Select value={currency} onValueChange={(v) => setCurrency(v as Currency)}>
                <SelectTrigger className="w-32 rounded-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(CURRENCIES) as Currency[]).map((c) => (
                    <SelectItem key={c} value={c}>
                      {CURRENCIES[c].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                <div className="text-sm font-medium">{t.upgrade.monthly}</div>
                <div className="mt-1 text-2xl font-semibold">
                  {formatPrice(currency, monthlyAmount)}
                </div>
                <div className="text-xs text-muted-foreground">{t.upgrade.perMonth}</div>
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
                  {t.upgrade.save18}
                </span>
                <div className="text-sm font-medium">{t.upgrade.yearly}</div>
                <div className="mt-1 text-2xl font-semibold">
                  {formatPrice(currency, yearlyAmount)}
                </div>
                <div className="text-xs text-muted-foreground">{t.upgrade.perYear}</div>
              </button>
            </div>

            <Button
              className="w-full rounded-full"
              size="lg"
              disabled={redirecting}
              onClick={async () => {
                setRedirecting(true);
                try {
                  const url = await createCheckoutSession({
                    data: {
                      priceId,
                      returnUrl: `${window.location.origin}/billing/return?session_id={CHECKOUT_SESSION_ID}`,
                      environment: getStripeEnvironment(),
                    },
                  });
                  if (!url) throw new Error("No checkout URL");
                  window.location.href = url;
                } catch (e) {
                  console.error(e);
                  alert(e instanceof Error ? e.message : "Checkout failed");
                  setRedirecting(false);
                }
              }}
            >
              {t.upgrade.continueToPayment}
            </Button>

          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
