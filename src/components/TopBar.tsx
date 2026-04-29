import { Download, Upload, FolderOpen, Save, Sparkles, Undo2, Redo2, Clipboard, X, Moon, Sun, LogIn, LogOut, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import patterraLogo from "@/assets/patterra-logo.png";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/hooks/use-i18n";
import { useAuth } from "@/hooks/use-auth";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

interface Props {
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  canPaste: boolean;
  pasteActive: boolean;
  onPaste: () => void;
  onSave: () => void;
  onOpenLoad: () => void;
  onSignIn: () => void;
  onExport: () => void;
  onImport: () => void;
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
  onSave,
  onOpenLoad,
  onSignIn,
  onExport,
  onImport,
  currentName,
}: Props) {
  const { theme, toggle } = useTheme();
  const { t } = useI18n();
  const { user, signOut } = useAuth();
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
        <LanguageSwitcher />
        <Button
          variant="outline"
          size="icon"
          onClick={toggle}
          aria-label={theme === "dark" ? t.topbar.toggleThemeLight : t.topbar.toggleThemeDark}
          title={theme === "dark" ? t.topbar.toggleThemeLight : t.topbar.toggleThemeDark}
          className="rounded-full border-border/60 bg-card/60 shadow-[var(--shadow-soft)] hover:bg-card"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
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
          onClick={onPaste}
          disabled={!canPaste}
          aria-label={pasteActive ? t.topbar.cancelPaste : t.topbar.paste}
          title={pasteActive ? t.topbar.cancelPaste : t.topbar.paste}
          className={
            pasteActive
              ? "rounded-full bg-primary px-4 text-primary-foreground shadow-[var(--shadow-soft)] hover:bg-primary/90"
              : "rounded-full border-border/60 bg-card/60 px-4 shadow-[var(--shadow-soft)] hover:bg-card disabled:opacity-40"
          }
        >
          {pasteActive ? (
            <>
              <X className="mr-1.5 h-4 w-4" />
              {t.text.cancel}
            </>
          ) : (
            <>
              <Clipboard className="mr-1.5 h-4 w-4" />
              {t.topbar.paste.split(" ")[0]}
            </>
          )}
        </Button>
        <Button
          variant="outline"
          onClick={onOpenLoad}
          aria-label={t.topbar.patterns}
          title={t.topbar.patterns}
          className="rounded-full border-border/60 bg-card/60 px-4 shadow-[var(--shadow-soft)] hover:bg-card"
        >
          <FolderOpen className="mr-1.5 h-4 w-4" />
          {t.topbar.patterns}
        </Button>
        <Button
          variant="outline"
          onClick={onImport}
          aria-label={t.import.button}
          title={t.import.button}
          className="rounded-full border-border/60 bg-card/60 px-4 shadow-[var(--shadow-soft)] hover:bg-card"
        >
          <Upload className="mr-1.5 h-4 w-4" />
          {t.import.button}
        </Button>
        <Button
          variant="outline"
          onClick={onExport}
          aria-label={t.export.button}
          title={t.export.title}
          className="rounded-full border-border/60 bg-card/60 px-4 shadow-[var(--shadow-soft)] hover:bg-card"
        >
          <Download className="mr-1.5 h-4 w-4" />
          {t.export.button}
        </Button>
        <Button
          onClick={onSave}
          title={t.topbar.savePattern}
          className="ml-1 rounded-full bg-primary px-5 text-primary-foreground shadow-[var(--shadow-soft)] hover:bg-primary/90"
        >
          <Save className="mr-2 h-4 w-4" />
          {t.topbar.savePattern}
        </Button>
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label={t.auth.account}
                title={user.email ?? t.auth.account}
                className="ml-1 rounded-full border-border/60 bg-card/60 shadow-[var(--shadow-soft)] hover:bg-card"
              >
                <UserIcon className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
                {user.email}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => signOut()}>
                <LogOut className="mr-2 h-4 w-4" />
                {t.auth.signOut}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button
            variant="outline"
            onClick={onSignIn}
            title={t.auth.signIn}
            className="ml-1 rounded-full border-border/60 bg-card/60 px-4 shadow-[var(--shadow-soft)] hover:bg-card"
          >
            <LogIn className="mr-1.5 h-4 w-4" />
            {t.auth.signIn}
          </Button>
        )}
      </div>
    </header>
  );
}
