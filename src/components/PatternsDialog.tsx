import { useEffect, useState } from "react";
import { FolderOpen, Save, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  deletePattern,
  listPatterns,
  savePattern,
  type SavedPattern,
} from "@/lib/patterns";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import { useI18n } from "@/hooks/use-i18n";

interface Props {
  open: boolean;
  mode: "save" | "load";
  onOpenChange: (open: boolean) => void;
  currentConfig: CanvasConfig;
  currentGrid: (string | null)[][];
  currentSymbols: (string | null)[][];
  currentId: string | null;
  currentName: string;
  onSaved: (pattern: SavedPattern) => void;
  onLoad: (pattern: SavedPattern) => void;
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
  currentId,
  currentName,
  onSaved,
  onLoad,
}: Props) {
  const { t } = useI18n();
  const [patterns, setPatterns] = useState<SavedPattern[]>([]);
  const [name, setName] = useState(currentName);

  useEffect(() => {
    if (open) {
      setPatterns(listPatterns());
      setName(currentName || t.patterns.untitled);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, currentName]);

  const refresh = () => setPatterns(listPatterns());

  const handleSave = () => {
    const trimmed = name.trim() || t.patterns.untitled;
    const saved = savePattern({
      id: currentId ?? undefined,
      name: trimmed,
      config: currentConfig,
      grid: currentGrid,
      symbols: currentSymbols,
    });
    onSaved(saved);
    onOpenChange(false);
  };

  const handleSaveAsNew = () => {
    const trimmed = name.trim() || t.patterns.untitled;
    const saved = savePattern({
      name: trimmed,
      config: currentConfig,
      grid: currentGrid,
      symbols: currentSymbols,
    });
    onSaved(saved);
    onOpenChange(false);
  };

  const handleDelete = (id: string) => {
    deletePattern(id);
    refresh();
  };

  const isSave = mode === "save";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            {isSave ? <Save className="h-4 w-4" /> : <FolderOpen className="h-4 w-4" />}
            {isSave ? t.patterns.saveTitle : t.patterns.loadTitle}
          </DialogTitle>
          <DialogDescription>
            {isSave ? t.patterns.saveDesc : t.patterns.loadDesc}
          </DialogDescription>
        </DialogHeader>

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
          <div className="max-h-72 overflow-y-auto rounded-xl border border-border/60 bg-card/40">
            {patterns.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                {t.patterns.empty}
              </p>
            ) : (
              <ul className="divide-y divide-border/60">
                {patterns.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-3 px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {p.name}
                        {p.id === currentId && (
                          <span className="ml-2 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-primary">
                            {t.patterns.current}
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {p.config.rows}×{p.config.cols} · gauge {p.config.stitchGauge}/
                        {p.config.rowGauge} · {formatDate(p.updatedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {!isSave && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => {
                            onLoad(p);
                            onOpenChange(false);
                          }}
                        >
                          {t.patterns.load}
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={t.patterns.delete(p.name)}
                        className="rounded-full text-muted-foreground hover:text-destructive"
                        onClick={() => handleDelete(p.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {isSave && (
          <DialogFooter className="gap-2 sm:gap-2">
            {currentId && (
              <Button variant="outline" className="rounded-full" onClick={handleSaveAsNew}>
                {t.patterns.saveAsNew}
              </Button>
            )}
            <Button className="rounded-full" onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              {currentId ? t.patterns.update : t.patterns.save}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
