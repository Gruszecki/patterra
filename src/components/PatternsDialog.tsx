import type { GarmentTemplate } from "@/lib/garment-templates";
import { useEffect, useMemo, useState } from "react";
import { FolderOpen, Save, Trash2, Loader2, LogIn, Upload, Lock, Sparkles } from "lucide-react";
import { renderPatternThumbnail } from "@/lib/pattern-thumbnail";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  deletePattern,
  listPatterns,
  savePattern,
  type SavedPattern,
} from "@/lib/patterns";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import type { Guideline } from "@/lib/guidelines";
import { useI18n } from "@/hooks/use-i18n";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

interface Props {
  open: boolean;
  mode: "save" | "load";
  onOpenChange: (open: boolean) => void;
  currentConfig: CanvasConfig;
  currentGrid: (string | null)[][];
  currentSymbols: (string | null)[][];
  currentGuidelines?: Guideline[];
  currentTemplate?: GarmentTemplate | null;
  currentId: string | null;
  currentName: string;
  onSaved: (pattern: SavedPattern) => void;
  onLoad: (pattern: SavedPattern) => void;
  onRequestSignIn: () => void;
  onImportFromStitchFiddle?: () => void;
  isPremium?: boolean;
  onUpgrade?: (reason: string) => void;
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PatternsDialog({
  open,
  mode,
  onOpenChange,
  currentConfig,
  currentGrid,
  currentSymbols,
  currentGuidelines,
  currentTemplate,
  currentId,
  currentName,
  onSaved,
  onLoad,
  onRequestSignIn,
  onImportFromStitchFiddle,
  isPremium = false,
  onUpgrade,
}: Props) {
  const { t } = useI18n();
  const { user } = useAuth();
  const [patterns, setPatterns] = useState<SavedPattern[]>([]);
  const [name, setName] = useState(currentName);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<SavedPattern | null>(null);
  const [deleting, setDeleting] = useState(false);

  const thumbnails = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of patterns) {
      map[p.id] = renderPatternThumbnail(p, 240);
    }
    return map;
    // Regenerate when set of patterns or any updatedAt changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patterns.map((p) => `${p.id}:${p.updatedAt}`).join("|")]);

  useEffect(() => {
    if (!open) return;
    setName(currentName || t.patterns.untitled);
    if (!user) {
      setPatterns([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    listPatterns()
      .then((p) => {
        if (!cancelled) setPatterns(p);
      })
      .catch((e) => toast.error(e.message))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, currentName, user]);

  const refresh = async () => {
    try {
      setPatterns(await listPatterns());
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const handleSave = async () => {
    const trimmed = name.trim() || t.patterns.untitled;
    if (!isPremium) {
      if (currentId) {
        const target = patterns.find((p) => p.id === currentId);
        if (target && target.isEditable === false) {
          onUpgrade?.(t.mobile.upgradeReadOnly);
          return;
        }
      } else {
        const editable = patterns.filter((p) => p.isEditable !== false).length;
        if (editable >= 3) {
          onUpgrade?.(t.mobile.upgradeSaveLimit);
          return;
        }
      }
    }
    setSaving(true);
    try {
      const saved = await savePattern({
        id: currentId ?? undefined,
        name: trimmed,
        config: currentConfig,
        grid: currentGrid,
        symbols: currentSymbols,
        guidelines: currentGuidelines,
        template: currentTemplate ?? null,
      });
      onSaved(saved);
      onOpenChange(false);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAsNew = async () => {
    const trimmed = name.trim() || t.patterns.untitled;
    if (!isPremium) {
      const editable = patterns.filter((p) => p.isEditable !== false).length;
      if (editable >= 3) {
        onUpgrade?.(t.mobile.upgradeSaveLimit);
        return;
      }
    }
    setSaving(true);
    try {
      const saved = await savePattern({
        name: trimmed,
        config: currentConfig,
        grid: currentGrid,
        symbols: currentSymbols,
        guidelines: currentGuidelines,
        template: currentTemplate ?? null,
      });
      onSaved(saved);
      onOpenChange(false);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deletePattern(pendingDelete.id);
      await refresh();
      setPendingDelete(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setDeleting(false);
    }
  };

  const isSave = mode === "save";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            {isSave ? <Save className="h-4 w-4" /> : <FolderOpen className="h-4 w-4" />}
            {isSave ? t.patterns.saveTitle : t.patterns.loadTitle}
          </DialogTitle>
          <DialogDescription>
            {isSave ? t.patterns.saveDesc : t.patterns.loadDesc}
          </DialogDescription>
        </DialogHeader>

        {!user ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <p className="text-sm text-muted-foreground">
              {isSave ? t.auth.saveRequiresAccount : t.auth.loadRequiresAccount}
            </p>
            <Button
              className="rounded-full"
              onClick={() => {
                onOpenChange(false);
                onRequestSignIn();
              }}
            >
              <LogIn className="mr-2 h-4 w-4" />
              {t.auth.signIn}
            </Button>
          </div>
        ) : (
          <>
            {isSave && !isPremium && (
              <button
                type="button"
                onClick={() => onUpgrade?.(t.mobile.upgradeSaveLimit)}
                className="flex w-full items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 text-left text-xs text-foreground transition-colors hover:bg-primary/10"
              >
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="flex-1">{t.mobile.freePlanSavedBanner}</span>
              </button>
            )}
            {isSave && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">{t.patterns.nameLabel}</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.patterns.namePlaceholder}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSave();
                  }}
                />
              </div>
            )}

            <div className="mt-2">
              <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
                {t.patterns.savedHeader(patterns.length)}
              </p>
              <div className="max-h-[28rem] overflow-y-auto rounded-xl border border-border/60 bg-card/40">
                {loading ? (
                  <p className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </p>
                ) : patterns.length === 0 ? (
                  <p className="px-4 py-10 text-center text-sm text-muted-foreground">
                    {t.patterns.empty}
                  </p>
                ) : (
                  <ul className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3">
                    {patterns.map((p) => {
                      const isCurrent = p.id === currentId;
                      const thumb = thumbnails[p.id];
                      const openPattern = () => {
                        onLoad(p);
                        onOpenChange(false);
                      };
                      const tileBody = (
                        <>
                          <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-muted/40">
                            {thumb ? (
                              <img
                                src={thumb}
                                alt={p.name}
                                className="max-h-full max-w-full"
                                style={{ imageRendering: "pixelated" }}
                              />
                            ) : (
                              <div className="h-full w-full" />
                            )}
                            {isCurrent && (
                              <span className="absolute right-1.5 top-1.5 rounded-full bg-primary/90 px-2 py-0.5 text-[10px] uppercase tracking-wider text-primary-foreground shadow">
                                {t.patterns.current}
                              </span>
                            )}
                            {p.isEditable === false && (
                              <span
                                title={t.mobile.readOnlyFreePlan}
                                className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full bg-background/90 px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground shadow"
                              >
                                <Lock className="h-3 w-3" />
                                {t.mobile.locked}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 p-2.5 pb-0">
                            <p className="truncate text-sm font-medium text-foreground">
                              {p.name}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {p.config.rows}×{p.config.cols} · {p.config.stitchGauge}/
                              {p.config.rowGauge} · {formatDate(p.updatedAt)}
                            </p>
                          </div>
                        </>
                      );
                      return (
                        <li
                          key={p.id}
                          className="group relative flex flex-col overflow-hidden rounded-xl border border-border/60 bg-background/60 transition-colors hover:border-primary/40"
                        >
                          {isSave ? (
                            <div className="flex flex-1 flex-col">{tileBody}</div>
                          ) : (
                            <button
                              type="button"
                              onClick={openPattern}
                              className="flex flex-1 cursor-pointer flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                            >
                              {tileBody}
                            </button>
                          )}
                          <div className="mt-auto flex items-center gap-1 px-2.5 pb-2.5 pt-2">
                            {!isSave && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 flex-1 rounded-full text-xs"
                                onClick={openPattern}
                              >
                                {t.patterns.load}
                              </Button>
                            )}
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label={t.patterns.delete(p.name)}
                              className="h-8 w-8 shrink-0 rounded-full text-muted-foreground hover:text-destructive"
                              onClick={() => setPendingDelete(p)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            {isSave && (
              <DialogFooter className="gap-2 sm:gap-2">
                {currentId && (
                  <Button
                    variant="outline"
                    className="rounded-full"
                    onClick={handleSaveAsNew}
                    disabled={saving}
                  >
                    {t.patterns.saveAsNew}
                  </Button>
                )}
                <Button className="rounded-full" onClick={handleSave} disabled={saving}>
                  {saving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  {currentId ? t.patterns.update : t.patterns.save}
                </Button>
              </DialogFooter>
            )}

        </>
        )}
      </DialogContent>
      <AlertDialog
        open={!!pendingDelete}
        onOpenChange={(o) => {
          if (!o && !deleting) setPendingDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.patterns.deleteConfirmTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete ? t.patterns.deleteConfirmDesc(pendingDelete.name) : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>{t.patterns.cancel}</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleConfirmDelete();
              }}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {t.patterns.deleteConfirmAction}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
