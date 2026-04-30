import { useState } from "react";
import { Mail, Loader2 } from "lucide-react";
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

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthDialog({ open, onOpenChange }: Props) {
  const { t } = useI18n();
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
