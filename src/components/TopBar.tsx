import { Download, Upload, FolderOpen, Save, Undo2, Redo2, Moon, Sun, LogIn, LogOut, User as UserIcon, Settings, Check, Globe, Clipboard, X, FilePlus, ChevronDown, Sparkles, CreditCard, Trash2, Mail, Shield, Ruler } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { LEGAL } from "@/lib/legal";
import { useUnits } from "@/lib/units";
import { ScrollText } from "lucide-react";
import { Shirt } from "lucide-react";
import { templateStrings } from "@/lib/garment-templates-i18n";
import { useState } from "react";
import { ContactDialog } from "@/components/ContactDialog";
import { QuickTour } from "@/components/QuickTour";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import patterraLogo from "@/assets/patterra-logo.png";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/hooks/use-i18n";
import { useAuth } from "@/hooks/use-auth";
import { LANGUAGES, type Language } from "@/lib/i18n";

interface Props {
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onSave: () => void;
  onSaveAs: () => void;
  onOpenLoad: () => void;
  onNewPattern: () => void;
  onNewFromTemplate?: () => void;
  onSignIn: () => void;
  onExport: () => void;
  onImport: () => void;
  currentName: string | null;
  canPaste: boolean;
  pasteActive: boolean;
  onTogglePaste: () => void;
  savedFlash?: boolean;
  isPremium?: boolean;
  onUpgrade?: () => void;
  onManageSubscription?: () => void;
  onDeleteAccount?: () => Promise<void> | void;
}

export function TopBar({
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onSave,
  onSaveAs,
  onOpenLoad,
  onNewPattern,
  onNewFromTemplate,
  onSignIn,
  onExport,
  onImport,
  currentName,
  canPaste,
  pasteActive,
  onTogglePaste,
  savedFlash = false,
  isPremium = false,
  onUpgrade,
  onManageSubscription,
  onDeleteAccount,
}: Props) {
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { theme, toggle } = useTheme();
  const { t, lang, setLang } = useI18n();
  const { units, setUnits } = useUnits();
  const { user, signOut } = useAuth();
  const { isAdmin } = useIsAdmin();
  const hl = "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground";
  const hlContent = "[&_[role=menuitem]]:focus:bg-accent [&_[role=menuitem]]:focus:text-accent-foreground [&_[role=menuitem][data-highlighted]]:bg-[#f4e4d7] [&_[role=menuitem][data-highlighted]]:text-[#3E3A36]";
  return (
    <header className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2 border-b border-border/60 bg-card/70 px-6 backdrop-blur-md">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center">
          <img
            src={patterraLogo}
            alt={t.app.title}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="min-w-0 leading-tight">
          <h1 className="font-display text-xl font-semibold text-foreground">{t.app.title}</h1>
          <p suppressHydrationWarning className="max-w-64 truncate text-xs text-muted-foreground">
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
        {/* Pattern menu — File-style menu grouping pattern-level actions. */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              aria-label={t.topbar.pattern}
              title={t.topbar.pattern}
              className="ml-1 rounded-full border-border/60 bg-card/60 px-4 shadow-[var(--shadow-soft)] hover:bg-card"
            >
              {t.topbar.pattern}
              <ChevronDown className="ml-1.5 h-4 w-4 opacity-70" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 [&>[role=menuitem]]:focus:bg-accent [&>[role=menuitem]]:focus:text-accent-foreground [&>[role=menuitem][data-highlighted]]:bg-[#f4e4d7] [&>[role=menuitem][data-highlighted]]:text-[#3E3A36]">
            <DropdownMenuItem onClick={onNewPattern} className="hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground">
              <FilePlus className="mr-2 h-4 w-4" />
              {t.topbar.newPattern}
            </DropdownMenuItem>
            {onNewFromTemplate && (
              <DropdownMenuItem onClick={onNewFromTemplate} className={hl}>
                <Shirt className="mr-2 h-4 w-4" />
                {templateStrings(lang).menu}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={onSave} className="hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground">
              <Save className="mr-2 h-4 w-4" />
              <span>{t.topbar.savePattern}</span>
              <span className="ml-auto text-xs opacity-70">Ctrl+S</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onSaveAs} className="hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground">
              <Save className="mr-2 h-4 w-4" />
              {t.topbar.saveAs}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onOpenLoad} className="hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground">
              <FolderOpen className="mr-2 h-4 w-4" />
              {t.topbar.openLibrary}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onTogglePaste} disabled={!canPaste && !pasteActive} className={hl}>
              {pasteActive ? <X className="mr-2 h-4 w-4" /> : <Clipboard className="mr-2 h-4 w-4" />}
              {pasteActive ? t.topbar.cancelPaste : t.tools.paste}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onImport} className="hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground">
              <Upload className="mr-2 h-4 w-4" />
              {t.import.button}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExport} className="hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground">
              <Download className="mr-2 h-4 w-4" />
              {t.export.button}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="relative ml-1">
          <Button
            onClick={onSave}
            title={t.topbar.savePattern}
            className="rounded-full bg-primary px-5 text-primary-foreground shadow-[var(--shadow-soft)] hover:bg-primary/90"
          >
            <Save className="mr-2 h-4 w-4" />
            {t.topbar.savePattern}
          </Button>
          <div
            aria-hidden={!savedFlash}
            className={`pointer-events-none absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[var(--shadow-soft)] transition-all duration-700 ease-out ${
              savedFlash ? "scale-100 opacity-100 duration-150" : "scale-75 opacity-0"
            }`}
          >
            <Check className="h-3 w-3" strokeWidth={3} />
          </div>
        </div>

        <div aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-border/60" />
        <QuickTour />

        {/* Settings and account remain separate from pattern actions. */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              aria-label={t.topbar.settings}
              title={t.topbar.settings}
              className="ml-1 rounded-full border-border/60 bg-card/60 shadow-[var(--shadow-soft)] hover:bg-card"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className={`w-56 ${hlContent}`}>
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
              {t.topbar.settings}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />

            <DropdownMenuSub>
              <DropdownMenuSubTrigger className={hl}>
                <Globe className="mr-2 h-4 w-4" />
                {t.topbar.language}
                <span className="ml-auto text-xs text-muted-foreground">
                  {LANGUAGES.find((l) => l.id === lang)?.abbr}
                </span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className={hlContent}>
                {LANGUAGES.map((l) => (
                  <DropdownMenuItem
                    key={l.id}
                    onClick={() => setLang(l.id as Language)}
                    className={hl}
                  >
                    <span className="mr-2 text-xs font-semibold leading-none">{l.abbr}</span>
                    <span>{l.label}</span>
                    {lang === l.id ? (
                      <Check className="ml-auto h-4 w-4 text-primary" />
                    ) : null}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuSub>
              <DropdownMenuSubTrigger className={hl}>
                <Ruler className="mr-2 h-4 w-4" />
                {t.topbar.units}
                <span className="ml-auto text-xs text-muted-foreground">
                  {units === "in" ? "in" : "cm"}
                </span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className={hlContent}>
                {(["cm", "in"] as const).map((u) => (
                  <DropdownMenuItem
                    key={u}
                    onClick={() => setUnits(u)}
                    className={hl}
                  >
                    <span className="mr-2 text-xs font-semibold leading-none">{u}</span>
                    {units === u ? (
                      <Check className="ml-auto h-4 w-4 text-primary" />
                    ) : null}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuItem onClick={toggle} className={hl}>
              {theme === "dark" ? (
                <Sun className="mr-2 h-4 w-4" />
              ) : (
                <Moon className="mr-2 h-4 w-4" />
              )}
              {theme === "dark" ? t.topbar.toggleThemeLight : t.topbar.toggleThemeDark}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => setContactOpen(true)}
              className={`font-medium text-primary focus:bg-primary/10 focus:text-primary data-[highlighted]:bg-primary/10 data-[highlighted]:text-primary cursor-pointer`}
            >
              <Mail className="mr-2 h-4 w-4" />
              {t.contact.navLabel}
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={hl}>
              <Link to="/terms">
                <ScrollText className="mr-2 h-4 w-4" />
                {(LEGAL[lang] ?? LEGAL.en).navLabel}
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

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
            <DropdownMenuContent align="end" className={`w-56 ${hlContent}`}>
              <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
                {user.email}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="flex items-center gap-2 text-xs">
                <Sparkles className={`h-3.5 w-3.5 ${isPremium ? "text-primary" : "text-muted-foreground"}`} />
                {isPremium ? t.account.premiumPlan : t.account.freePlan}
              </DropdownMenuLabel>
              {isPremium ? (
                <DropdownMenuItem onClick={() => onManageSubscription?.()} className={hl}>
                  <CreditCard className="mr-2 h-4 w-4" />
                  {t.account.manageSubscription}
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={() => onUpgrade?.()} className={hl}>
                  <Sparkles className="mr-2 h-4 w-4" />
                  {t.account.upgradeToPremium}
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              {isAdmin ? (
                <DropdownMenuItem asChild className={hl}>
                  <Link to="/admin">
                    <Shield className="mr-2 h-4 w-4" />
                    Admin panel
                  </Link>
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuItem onClick={() => signOut()} className={hl}>
                <LogOut className="mr-2 h-4 w-4" />
                {t.auth.signOut}
              </DropdownMenuItem>
              {onDeleteAccount ? (
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    setConfirmDeleteOpen(true);
                  }}
                  className="text-destructive focus:bg-destructive/10 focus:text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t.account.deleteAccount}
                </DropdownMenuItem>
              ) : null}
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
      <AlertDialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.account.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.account.deleteDesc}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>{t.patterns.cancel}</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={async (e) => {
                e.preventDefault();
                if (!onDeleteAccount) return;
                setDeleting(true);
                try {
                  await onDeleteAccount();
                  setConfirmDeleteOpen(false);
                } finally {
                  setDeleting(false);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? t.account.deleting : t.account.deleteAccount}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <ContactDialog open={contactOpen} onOpenChange={setContactOpen} />
    </header>
  );
}
