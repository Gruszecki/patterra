import { useEffect, useState } from "react";
import { X, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { ContactDialog } from "@/components/ContactDialog";

const STORAGE_KEY = "patterra-feedback-banner-dismissed";

export function FeedbackBanner() {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    try {
      const dismissed = window.localStorage.getItem(STORAGE_KEY);
      setVisible(dismissed !== "true");
    } catch {
      setVisible(true);
    }
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // ignore
    }
  };

  const openDialog = () => setDialogOpen(true);

  return (
    <>
      {visible ? (
        <div className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-6 md:max-w-sm">
          <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/95 p-4 shadow-[var(--shadow-cozy)] backdrop-blur-md">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-chart-2 to-primary" />
            <Button
              variant="ghost"
              size="icon"
              onClick={dismiss}
              aria-label={t.contact.bannerDismiss}
              className="absolute right-2 top-2 h-7 w-7 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
            <div className="pr-6">
              <p className="text-sm font-medium text-foreground">
                {t.contact.bannerTitle}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {t.contact.bannerBody}
              </p>
              <div className="mt-3">
                <Button
                  size="sm"
                  onClick={openDialog}
                  className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <Mail className="mr-1.5 h-3.5 w-3.5" />
                  {t.contact.bannerCta}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <Button
          variant="default"
          size="icon"
          onClick={openDialog}
          aria-label={t.contact.fabLabel}
          title={t.contact.fabLabel}
          className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-[var(--shadow-cozy)] transition-transform hover:scale-105 active:scale-95"
        >
          <Mail className="h-6 w-6" />
        </Button>
      )}
      <ContactDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  );
}
