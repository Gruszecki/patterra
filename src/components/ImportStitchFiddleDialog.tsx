import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Upload, FileWarning, FilePlus2, Replace, X, Lightbulb } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { parseStitchFiddlePdf, type StitchFiddleImport } from "@/lib/stitch-fiddle-import";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Replace the active canvas + palette with the imported chart. */
  onReplace: (result: StitchFiddleImport, fileName?: string) => void;
  /** Save the imported chart as a new pattern (without disturbing the active canvas). */
  onOpenAsNew: (result: StitchFiddleImport, fileName?: string) => void | Promise<void>;
  /** Whether the user is signed in (controls availability of "Save as new"). */
  canSaveAsNew: boolean;
  /** When true, skip the Replace/Save-as-new prompt and just replace. */
  canvasIsEmpty: boolean;
}

const PREVIEW_MAX = 240;
const THUMB_MAX = 96;

interface ParsedItem {
  id: string;
  fileName: string;
  result: StitchFiddleImport;
}

interface ParseError {
  fileName: string;
  message: string;
}

function ChartPreview({
  result,
  size,
  className,
}: {
  result: StitchFiddleImport;
  size: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cvs = ref.current;
    if (!cvs) return;
    const cellSize = Math.max(
      1,
      Math.floor(Math.min(size / result.cols, size / result.rows)),
    );
    cvs.width = result.cols * cellSize;
    cvs.height = result.rows * cellSize;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, cvs.width, cvs.height);
    for (let r = 0; r < result.rows; r++) {
      for (let c = 0; c < result.cols; c++) {
        const v = result.grid[r]?.[c];
        if (!v) continue;
        ctx.fillStyle = v;
        ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
      }
    }
  }, [result, size]);
  return (
    <canvas
      ref={ref}
      className={className}
      style={{ imageRendering: "pixelated", maxWidth: size, maxHeight: size }}
    />
  );
}

export function ImportStitchFiddleDialog({
  open,
  onOpenChange,
  onReplace,
  onOpenAsNew,
  canSaveAsNew,
  canvasIsEmpty,
}: Props) {
  const { t } = useI18n();
  const [parsing, setParsing] = useState(false);
  const [progress, setProgress] = useState<{ file: string; done: number; total: number } | null>(null);
  const [items, setItems] = useState<ParsedItem[]>([]);
  const [errors, setErrors] = useState<ParseError[]>([]);
  const [savingAsNew, setSavingAsNew] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset when closed.
  useEffect(() => {
    if (!open) {
      setItems([]);
      setErrors([]);
      setParsing(false);
      setProgress(null);
      setSavingAsNew(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [open]);

  const handleFiles = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;
      setParsing(true);
      setErrors([]);
      const parsed: ParsedItem[] = [];
      const errs: ParseError[] = [];
      for (const file of files) {
        try {
          setProgress({ file: file.name, done: 0, total: 1 });
          const r = await parseStitchFiddlePdf(file, ({ done, total }) => {
            setProgress({ file: file.name, done, total });
          });
          parsed.push({
            id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
            fileName: file.name,
            result: r,
          });
        } catch (e) {
          errs.push({
            fileName: file.name,
            message: (e as Error).message || t.import.parseFailed,
          });
        }
      }
      setParsing(false);
      setProgress(null);
      setErrors(errs);

      // Single file + canvas empty → load it directly (legacy fast-path).
      if (parsed.length === 1 && errs.length === 0 && canvasIsEmpty) {
        onReplace(parsed[0].result, parsed[0].fileName);
        onOpenChange(false);
        return;
      }
      setItems(parsed);
    },
    [t, canvasIsEmpty, onReplace, onOpenChange],
  );

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((p) => p.id !== id));
  };

  const handleReplaceSingle = () => {
    if (items.length !== 1) return;
    onReplace(items[0].result, items[0].fileName);
    onOpenChange(false);
  };

  const handleSaveAllAsNew = async () => {
    if (items.length === 0) return;
    setSavingAsNew(true);
    try {
      for (const item of items) {
        await onOpenAsNew(item.result, item.fileName);
      }
      onOpenChange(false);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSavingAsNew(false);
    }
  };

  const reset = () => {
    setItems([]);
    setErrors([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const showResults = items.length > 0;
  const isMulti = items.length > 1;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <Upload className="h-4 w-4" />
            {t.import.title}
          </DialogTitle>
          <DialogDescription>{t.import.description}</DialogDescription>
        </DialogHeader>

        {!showResults && !parsing && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-primary/30 bg-primary/5 p-3 text-xs leading-relaxed text-foreground/90">
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
                <Lightbulb className="h-3.5 w-3.5" />
                {t.import.tipsTitle}
              </div>
              <ul className="ml-1 list-disc space-y-1 pl-4 text-muted-foreground marker:text-primary/60">
                <li>{t.import.tipSize}</li>
                <li>{t.import.tipSymbols}</li>
                <li>{t.import.tipGrid}</li>
                <li>{t.import.tipNumbers}</li>
              </ul>
            </div>
            <label
              htmlFor="stitch-fiddle-pdf"
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border/70 bg-card/40 px-6 py-10 text-center transition-colors hover:border-primary/60 hover:bg-card/60"
            >
              <Upload className="h-6 w-6 text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">{t.import.dropzone}</p>
              <p className="text-xs text-muted-foreground">{t.import.dropzoneHint}</p>
            </label>
            <input
              ref={fileInputRef}
              id="stitch-fiddle-pdf"
              type="file"
              accept="application/pdf,.pdf"
              multiple
              className="sr-only"
              onChange={(e) => {
                const fs = Array.from(e.target.files ?? []);
                if (fs.length) handleFiles(fs);
              }}
            />
            {errors.length > 0 && (
              <div className="space-y-1.5">
                {errors.map((err, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
                  >
                    <FileWarning className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <p className="min-w-0 break-words">
                      <span className="font-medium">{err.fileName}:</span> {err.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              {t.import.notes}
            </p>
          </div>
        )}

        {parsing && (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <p>{progress ? t.import.parsingPage(progress.done, progress.total) : t.import.parsing}</p>
            {progress && (
              <p className="max-w-full truncate text-xs text-muted-foreground/80" title={progress.file}>
                {progress.file}
              </p>
            )}
          </div>
        )}

        {showResults && !isMulti && (
          <div className="min-w-0 space-y-4">
            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start">
              <div className="flex shrink-0 items-center justify-center rounded-xl border border-border/60 bg-card/40 p-2">
                <ChartPreview result={items[0].result} size={PREVIEW_MAX} className="rounded-md" />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <p className="truncate text-xs text-muted-foreground" title={items[0].fileName}>
                  {items[0].fileName}
                </p>
                <p className="text-sm font-medium text-foreground">
                  {t.import.detected(items[0].result.rows, items[0].result.cols)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t.import.paletteCount(items[0].result.palette.length)}
                </p>
                <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto pr-1">
                  {items[0].result.palette.map((hex, i) => (
                    <div
                      key={i}
                      className="flex max-w-full items-center gap-1.5 rounded-full border border-border/60 bg-card/60 px-2 py-1 text-[11px]"
                      title={items[0].result.paletteNames[i] ?? hex}
                    >
                      <span
                        className="inline-block h-3 w-3 shrink-0 rounded-full border border-border/60"
                        style={{ background: hex }}
                      />
                      <span className="truncate font-mono text-muted-foreground">
                        {items[0].result.paletteNames[i] || hex}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {errors.length > 0 && (
              <div className="space-y-1.5">
                {errors.map((err, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
                  >
                    <FileWarning className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <p className="min-w-0 break-words">
                      <span className="font-medium">{err.fileName}:</span> {err.message}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <DialogFooter className="flex-wrap gap-2 sm:gap-2">
              <Button variant="outline" className="rounded-full" onClick={reset}>
                {t.import.chooseDifferent}
              </Button>
              {canSaveAsNew && (
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={handleSaveAllAsNew}
                  disabled={savingAsNew}
                >
                  {savingAsNew ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <FilePlus2 className="mr-2 h-4 w-4" />
                  )}
                  {t.import.openAsNew}
                </Button>
              )}
              <Button className="rounded-full" onClick={handleReplaceSingle}>
                <Replace className="mr-2 h-4 w-4" />
                {t.import.replaceCanvas}
              </Button>
            </DialogFooter>
          </div>
        )}

        {showResults && isMulti && (
          <div className="min-w-0 space-y-4">
            <p className="text-sm font-medium text-foreground">
              {items.length} {items.length === 1 ? "file" : "files"} ready
            </p>
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex min-w-0 items-center gap-3 rounded-xl border border-border/60 bg-card/40 p-2"
                >
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-md bg-card/60">
                    <ChartPreview result={item.result} size={THUMB_MAX} className="rounded-sm" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground" title={item.fileName}>
                      {item.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t.import.detected(item.result.rows, item.result.cols)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t.import.paletteCount(item.result.palette.length)}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 rounded-full"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            {errors.length > 0 && (
              <div className="space-y-1.5">
                {errors.map((err, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
                  >
                    <FileWarning className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <p className="min-w-0 break-words">
                      <span className="font-medium">{err.fileName}:</span> {err.message}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <DialogFooter className="flex-wrap gap-2 sm:gap-2">
              <Button variant="outline" className="rounded-full" onClick={reset}>
                {t.import.chooseDifferent}
              </Button>
              {canSaveAsNew ? (
                <Button
                  className="rounded-full"
                  onClick={handleSaveAllAsNew}
                  disabled={savingAsNew}
                >
                  {savingAsNew ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <FilePlus2 className="mr-2 h-4 w-4" />
                  )}
                  {t.import.openAsNew}
                </Button>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {t.import.notes}
                </p>
              )}
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
