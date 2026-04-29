import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Upload, FileWarning, FilePlus2, Replace } from "lucide-react";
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
  onReplace: (result: StitchFiddleImport) => void;
  /** Save the imported chart as a new pattern (without disturbing the active canvas). */
  onOpenAsNew: (result: StitchFiddleImport) => void | Promise<void>;
  /** Whether the user is signed in (controls availability of "Open as new"). */
  canSaveAsNew: boolean;
  /** When true, skip the Replace/Open-as-new prompt and just replace. */
  canvasIsEmpty: boolean;
}

const PREVIEW_MAX = 320;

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
  const [result, setResult] = useState<StitchFiddleImport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingAsNew, setSavingAsNew] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  // Reset when closed.
  useEffect(() => {
    if (!open) {
      setResult(null);
      setError(null);
      setParsing(false);
      setSavingAsNew(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [open]);

  // Render preview to canvas whenever a result lands.
  useEffect(() => {
    if (!result) return;
    const cvs = previewCanvasRef.current;
    if (!cvs) return;
    const cellSize = Math.max(
      2,
      Math.floor(Math.min(PREVIEW_MAX / result.cols, PREVIEW_MAX / result.rows)),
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
  }, [result]);

  const handleFile = useCallback(async (file: File) => {
    setParsing(true);
    setError(null);
    setResult(null);
    try {
      const r = await parseStitchFiddlePdf(file);
      // If the canvas is empty, skip the prompt and just load the import.
      if (canvasIsEmpty) {
        onReplace(r);
        onOpenChange(false);
        return;
      }
      setResult(r);
    } catch (e) {
      setError((e as Error).message || t.import.parseFailed);
    } finally {
      setParsing(false);
    }
  }, [t, canvasIsEmpty, onReplace, onOpenChange]);

  const handleReplace = () => {
    if (!result) return;
    onReplace(result);
    onOpenChange(false);
  };

  const handleSaveAsNew = async () => {
    if (!result) return;
    setSavingAsNew(true);
    try {
      await onOpenAsNew(result);
      onOpenChange(false);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSavingAsNew(false);
    }
  };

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

        {!result && !parsing && (
          <div className="space-y-3">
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
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                <FileWarning className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <p>{error}</p>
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
            {t.import.parsing}
          </div>
        )}

        {result && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="flex shrink-0 items-center justify-center rounded-xl border border-border/60 bg-card/40 p-2">
                <canvas
                  ref={previewCanvasRef}
                  className="rounded-md"
                  style={{ imageRendering: "pixelated", maxWidth: PREVIEW_MAX, maxHeight: PREVIEW_MAX }}
                />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-sm font-medium text-foreground">
                  {t.import.detected(result.rows, result.cols)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t.import.paletteCount(result.palette.length)}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {result.palette.map((hex, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 rounded-full border border-border/60 bg-card/60 px-2 py-1 text-[11px]"
                      title={result.paletteNames[i] ?? hex}
                    >
                      <span
                        className="inline-block h-3 w-3 rounded-full border border-border/60"
                        style={{ background: hex }}
                      />
                      <span className="font-mono text-muted-foreground">
                        {result.paletteNames[i] || hex}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                variant="outline"
                className="rounded-full"
                onClick={() => {
                  setResult(null);
                  setError(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
              >
                {t.import.chooseDifferent}
              </Button>
              {canSaveAsNew && (
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={handleSaveAsNew}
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
              <Button className="rounded-full" onClick={handleReplace}>
                <Replace className="mr-2 h-4 w-4" />
                {t.import.replaceCanvas}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
