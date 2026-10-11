import { useState } from "react";
import { Mail, Loader2 } from "lucide-react";
import { Link as RouterLink } from "@tanstack/react-router";
import { LEGAL } from "@/lib/legal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useI18n } from "@/hooks/use-i18n";
import { toast } from "sonner";
import { track } from "@/lib/analytics";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthDialog({ open, onOpenChange }: Props) {
  const { t, lang } = useI18n();
  const doc = LEGAL[lang] ?? LEGAL.en;
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEmail("");
    setCode("");
    setStep("email");
    setBusy(false);
  };

  const handleSendCode = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error(t.auth.invalidEmail);
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: window.location.origin,
      },
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setStep("code");
    toast.success(t.auth.codeSent);
  };

  const handleVerify = async (value: string) => {
    setBusy(true);
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: value,
      type: "email",
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      setCode("");
      return;
    }
    toast.success(t.auth.signedIn);
    track("auth_signin", "email");
    onOpenChange(false);
    reset();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) reset();
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <Mail className="h-4 w-4" />
            {step === "email" ? t.auth.signInTitle : t.auth.codeTitle}
          </DialogTitle>
          <DialogDescription>
            {step === "email" ? t.auth.signInDesc : t.auth.codeDesc(email)}
          </DialogDescription>
        </DialogHeader>

        {step === "email" ? (
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">{t.auth.emailLabel}</label>
            <Input
              type="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSendCode();
              }}
              disabled={busy}
            />
            <Button
              className="w-full rounded-full"
              onClick={handleSendCode}
              disabled={busy}
            >
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {t.auth.sendCode}
            </Button>
            <div className="flex items-center gap-2">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <div className="h-px flex-1 bg-border" />
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full rounded-full"
              onClick={async () => {
                setBusy(true);
                const result = await lovable.auth.signInWithOAuth("google", {
                  redirect_uri: window.location.origin,
                });
                if (result.error) {
                  setBusy(false);
                  toast.error(result.error.message ?? "Google sign-in failed");
                  return;
                }
                if (result.redirected) return;
                track("auth_signin", "google");
                onOpenChange(false);
                reset();
              }}
              disabled={busy}
            >
              <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </Button>
            <p className="px-1 text-center text-[11px] leading-relaxed text-muted-foreground">
              {doc.consentPrefix}{" "}
              <RouterLink
                to="/terms"
                onClick={() => onOpenChange(false)}
                className="font-medium text-primary underline-offset-2 hover:underline"
              >
                {doc.consentLinkLabel}
              </RouterLink>
              {doc.consentSuffix}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-center">
              <InputOTP
                maxLength={6}
                value={code}
                onChange={(v) => {
                  setCode(v);
                  if (v.length === 6 && !busy) handleVerify(v);
                }}
                disabled={busy}
                autoFocus
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>
            {busy && (
              <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.auth.verifying}
              </p>
            )}
            <button
              type="button"
              className="block w-full text-center text-xs text-muted-foreground underline-offset-2 hover:underline"
              onClick={() => {
                setStep("email");
                setCode("");
              }}
              disabled={busy}
            >
              {t.auth.useDifferentEmail}
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
