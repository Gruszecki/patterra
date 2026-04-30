import { Clipboard, X, Undo2, Redo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import patterraLogo from "@/assets/patterra-logo.png";
import { useI18n } from "@/hooks/use-i18n";
import { YarnBallButton } from "@/components/YarnBallButton";

interface Props {
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  canPaste: boolean;
  pasteActive: boolean;
  onPaste: () => void;
  onOpenMenu: () => void;
  currentName: string | null;
}

export function TopBar({
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  canPaste,
  pasteActive,
  onPaste,
  onOpenMenu,
  currentName,
}: Props) {
  const { t } = useI18n();
  return (
    <header className="flex h-16 items-center justify-between border-b border-border/60 bg-card/70 px-6 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center">
          <img
            src={patterraLogo}
            alt={t.app.title}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="leading-tight">
          <h1 className="font-display text-xl font-semibold text-foreground">{t.app.title}</h1>
          <p suppressHydrationWarning className="text-xs text-muted-foreground">
            {currentName ? currentName : t.app.tagline}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label={t.topbar.undo}
          title={t.topbar.undo}
          className="rounded-full border-border/60 bg-card/60 shadow-[var(--shadow-soft)] hover:bg-card disabled:opacity-40"
        >
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label={t.topbar.redo}
          title={t.topbar.redo}
          className="rounded-full border-border/60 bg-card/60 shadow-[var(--shadow-soft)] hover:bg-card disabled:opacity-40"
        >
          <Redo2 className="h-4 w-4" />
        </Button>
        <Button
          variant={pasteActive ? "default" : "outline"}
          size="icon"
          onClick={onPaste}
          disabled={!canPaste}
          aria-label={pasteActive ? t.topbar.cancelPaste : t.topbar.paste}
          title={pasteActive ? t.topbar.cancelPaste : t.topbar.paste}
          className={
            pasteActive
              ? "rounded-full bg-primary text-primary-foreground shadow-[var(--shadow-soft)] hover:bg-primary/90"
              : "rounded-full border-border/60 bg-card/60 shadow-[var(--shadow-soft)] hover:bg-card disabled:opacity-40"
          }
        >
          {pasteActive ? <X className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
        </Button>
        <YarnBallButton onClick={onOpenMenu} label={t.menu.open} />
      </div>
    </header>
  );
}
