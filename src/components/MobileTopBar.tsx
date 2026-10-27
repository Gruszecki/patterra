import { useState } from "react";
import {
  Menu,
  Save,
  FolderOpen,
  FilePlus,
  Download,
  Upload,
  Undo2,
  Redo2,
  Clipboard,
  X,
  LogIn,
  LogOut,
  User as UserIcon,
  Moon,
  Sun,
  Globe,
  Settings2,
  Sparkles,
  CreditCard,
  Trash2,
  Check,
  Mail,
  Shield,
  ScrollText,
  Ruler,
} from "lucide-react";
import { Shirt } from "lucide-react";
import { templateStrings } from "@/lib/garment-templates-i18n";
import { LEGAL } from "@/lib/legal";
import { useUnits } from "@/lib/units";
import { Link } from "@tanstack/react-router";
import { useIsAdmin } from "@/hooks/use-is-admin";
import patterraLogo from "@/assets/patterra-logo.png";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/hooks/use-i18n";
import { useAuth } from "@/hooks/use-auth";
import { LANGUAGES, type Language } from "@/lib/i18n";
import { ContactDialog } from "@/components/ContactDialog";
import { QuickTour } from "@/components/QuickTour";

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
  onOpenAdvanced: () => void;
}

export function MobileTopBar(props: Props) {
  const {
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
    onOpenAdvanced,
  } = props;
  const { t, lang, setLang } = useI18n();
  const { units, setUnits } = useUnits();
  const { theme, toggle } = useTheme();
  const { user, signOut } = useAuth();
  const { isAdmin } = useIsAdmin();
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const close = () => setMenuOpen(false);
  const run = (fn: () => void) => () => {
    close();
    fn();
  };

  return (
    <header className="flex min-h-14 flex-wrap items-center justify-between gap-y-2 border-b border-border/60 bg-card/70 px-3 py-2 backdrop-blur-md">
      <div className="flex min-w-0 items-center gap-2">
        <img src={patterraLogo} alt={t.app.title} className="h-8 w-8 object-contain" />
        <div className="min-w-0 leading-tight">
          <h1 className="truncate font-display text-base font-semibold text-foreground">
            {t.app.title}
          </h1>
          {currentName ? (
            <p suppressHydrationWarning className="truncate text-[10px] text-muted-foreground">
              {currentName}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label={t.topbar.undo}
          className="rounded-full disabled:opacity-40"
        >
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label={t.topbar.redo}
          className="rounded-full disabled:opacity-40"
        >
          <Redo2 className="h-4 w-4" />
        </Button>
        <div className="relative">
          <Button
            size="icon"
            onClick={onSave}
            aria-label={t.topbar.savePattern}
            className="rounded-full bg-primary text-primary-foreground shadow-[var(--shadow-soft)] hover:bg-primary/90"
          >
            <Save className="h-4 w-4" />
          </Button>
          <div
            aria-hidden={!savedFlash}
            className={`pointer-events-none absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[var(--shadow-soft)] transition-all duration-700 ease-out ${
              savedFlash ? "scale-100 opacity-100 duration-150" : "scale-75 opacity-0"
            }`}
          >
            <Check className="h-2.5 w-2.5" strokeWidth={3} />
          </div>
        </div>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              aria-label="Menu"
              className="rounded-full border-border/60 bg-card/60 shadow-[var(--shadow-soft)]"
            >
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="w-[85vw] max-w-sm overflow-y-auto cozy-scrollbar p-0"
          >
            <SheetHeader className="border-b border-border/60 p-4">
              <SheetTitle className="font-display text-base">
                {t.app.title}
              </SheetTitle>
              {user ? (
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              ) : null}
            </SheetHeader>

            <div className="flex flex-col p-2">
              <MenuSection label={t.topbar.pattern}>
                <MenuItem icon={FilePlus} label={t.topbar.newPattern} onClick={run(onNewPattern)} />
                {onNewFromTemplate && <MenuItem icon={Shirt} label={templateStrings(lang).menu} onClick={run(onNewFromTemplate)} />}
                <MenuItem icon={Save} label={t.topbar.savePattern} onClick={run(onSave)} />
                <MenuItem icon={Save} label={t.topbar.saveAs} onClick={run(onSaveAs)} />
                <MenuItem icon={FolderOpen} label={t.topbar.openLibrary} onClick={run(onOpenLoad)} />
                <MenuItem icon={Upload} label={t.import.button} onClick={run(onImport)} />
                <MenuItem icon={Download} label={t.export.button} onClick={run(onExport)} />
              </MenuSection>

              <MenuSection label={t.tools.title}>
                <MenuItem
                  icon={pasteActive ? X : Clipboard}
                  label={pasteActive ? t.topbar.cancelPaste : t.tools.paste}
                  onClick={run(onTogglePaste)}
                  disabled={!canPaste && !pasteActive}
                />
              </MenuSection>

              <MenuSection label={t.workspace.aria}>
                <MenuItem
                  icon={Settings2}
                  label={t.mobile.advancedExport}
                  onClick={run(onOpenAdvanced)}
                />
              </MenuSection>

              <MenuSection label={t.topbar.settings}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-foreground hover:bg-muted">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <span className="flex-1">{t.topbar.language}</span>
                      <span className="text-xs text-muted-foreground">
                        {LANGUAGES.find((l) => l.id === lang)?.abbr}
                      </span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    {LANGUAGES.map((l) => (
                      <DropdownMenuItem
                        key={l.id}
                        onClick={() => setLang(l.id as Language)}
                      >
                        <span className="mr-2 text-xs font-semibold leading-none">{l.abbr}</span>
                        <span>{l.label}</span>
                        {lang === l.id ? (
                          <Check className="ml-auto h-4 w-4 text-primary" />
                        ) : null}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                <button
                  onClick={() => setUnits(units === "cm" ? "in" : "cm")}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-foreground hover:bg-muted"
                >
                  <Ruler className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1">{t.topbar.units}</span>
                  <span className="text-xs text-muted-foreground">
                    {units === "in" ? "in ″" : "cm"}
                  </span>
                </button>
                <MenuItem
                  icon={theme === "dark" ? Sun : Moon}
                  label={theme === "dark" ? t.topbar.toggleThemeLight : t.topbar.toggleThemeDark}
                  onClick={toggle}
                />
                <button
                  onClick={() => {
                    close();
                    setContactOpen(true);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg bg-primary/10 px-3 py-2.5 text-left text-sm font-medium text-primary transition-colors hover:bg-primary/20"
                >
                  <Mail className="h-4 w-4" />
                  <span className="flex-1">{t.contact.navLabel}</span>
                </button>
                <Link
                  to="/terms"
                  onClick={close}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-foreground hover:bg-muted"
                >
                  <ScrollText className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1">{(LEGAL[lang] ?? LEGAL.en).navLabel}</span>
                </Link>
              </MenuSection>

              <MenuSection label={t.auth.account}>
                {user ? (
                  <>
                    <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
                      <Sparkles
                        className={`h-3.5 w-3.5 ${isPremium ? "text-primary" : "text-muted-foreground"}`}
                      />
                      {isPremium ? t.account.premiumPlan : t.account.freePlan}
                    </div>
                    {isPremium ? (
                      <MenuItem
                        icon={CreditCard}
                        label={t.account.manageSubscription}
                        onClick={run(() => onManageSubscription?.())}
                      />
                    ) : (
                      <MenuItem
                        icon={Sparkles}
                        label={t.account.upgradeToPremium}
                        onClick={run(() => onUpgrade?.())}
                      />
                    )}
                    {isAdmin ? (
                      <Link
                        to="/admin"
                        onClick={close}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-foreground hover:bg-muted"
                      >
                        <Shield className="h-4 w-4 text-muted-foreground" />
                        <span className="flex-1">Admin panel</span>
                      </Link>
                    ) : null}
                    <MenuItem icon={LogOut} label={t.auth.signOut} onClick={run(() => signOut())} />
                    {onDeleteAccount ? (
                      <MenuItem
                        icon={Trash2}
                        label={t.account.deleteAccount}
                        destructive
                        onClick={() => {
                          close();
                          setConfirmDeleteOpen(true);
                        }}
                      />
                    ) : null}
                  </>
                ) : (
                  <MenuItem icon={LogIn} label={t.auth.signIn} onClick={run(onSignIn)} />
                )}
              </MenuSection>
            </div>
            <SheetClose className="sr-only">Close</SheetClose>
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex basis-full justify-end border-t border-border/60 pt-2">
        <QuickTour />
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

function MenuSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-2">
      <div className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="flex flex-col">{children}</div>
    </div>
  );
}

function MenuItem({
  icon: Icon,
  label,
  onClick,
  disabled,
  destructive,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  destructive?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        destructive
          ? "text-destructive hover:bg-destructive/10"
          : "text-foreground hover:bg-muted"
      }`}
    >
      <Icon className={`h-4 w-4 ${destructive ? "text-destructive" : "text-muted-foreground"}`} />
      <span className="flex-1">{label}</span>
    </button>
  );
}
