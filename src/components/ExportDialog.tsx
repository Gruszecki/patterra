import { useState } from "react";
import { Download, FileImage, FileText, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useI18n } from "@/hooks/use-i18n";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import type { Guideline } from "@/lib/guidelines";
import type { SegmentCountMode, SegmentSide } from "@/lib/segments";
import { exportPdf, exportPng } from "@/lib/export";
import { exportLooseLoopPdf } from "@/lib/export-looseloop";
import { track } from "@/lib/analytics";
import { isNoStitch } from "@/lib/palette";
import type { ExportSettings } from "@/components/AdvancedSettingsSidebar";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  defaultName: string;
  config: CanvasConfig;
  grid: (string | null)[][];
  symbols: (string | null)[][];
  guidelines: Guideline[];
  segmentMode: SegmentCountMode;
  segmentSide: SegmentSide;
  exportSettings: ExportSettings;
  symbolDescriptions: Record<string, string>;
  colorNames: Record<string, string>;
}

export function ExportDialog({
  open,
  onOpenChange,
  defaultName,
  config,
  grid,
  symbols,
  guidelines,
  segmentMode,
  segmentSide,
  exportSettings,
  symbolDescriptions,
  colorNames,
}: Props) {
  const { t } = useI18n();
  const [name, setName] = useState(defaultName || "");
  const [subtitle, setSubtitle] = useState("");
  const [busy, setBusy] = useState<"pdf" | "png" | "ll" | null>(null);

  const opts = () => ({
    name: name.trim() || defaultName || t.export.defaultName,
    subtitle,
    config,
    grid,
    symbols,
    guidelines,
    includeRowColLabels: true,
    includeGuidelines: true,
    includeSegmentCounts: exportSettings.includeSegmentCounts && segmentMode !== "off",
    includeLegend: exportSettings.includeLegend || exportSettings.bwPrint,
    includeGauge: true,
    includeStitchCountsPage: exportSettings.includeStitchCountsPage,
    bwPrint: exportSettings.bwPrint,
    symbolDescriptions,
    colorNames,
    segmentMode,
    segmentSide,
  });

  const onPdf = async () => {
    try {
      setBusy("pdf");
      await new Promise((r) => setTimeout(r, 10));
      await exportPdf(opts());
      toast.success(t.export.exportedPdf);
      onOpenChange(false);
    } catch (e) {
      console.error(e);
      toast.error(t.export.exportFailed);
    } finally {
      setBusy(null);
    }
  };

  const hasNoStitch = grid.some((row) => row.some((c) => !!c && isNoStitch(c)));

  const onLooseLoop = async () => {
    if (hasNoStitch) return;
    try {
      setBusy("ll");
      await new Promise((r) => setTimeout(r, 10));
      const o = opts();
      await exportLooseLoopPdf({ name: o.name, subtitle, config, grid, symbols, colorNames });
      track("action", "export_looseloop");
      toast.success(t.export.exportedPdf);
      onOpenChange(false);
    } catch (e) {
      console.error(e);
      toast.error(t.export.exportFailed);
    } finally {
      setBusy(null);
    }
  };

  const onPng = async () => {
    try {
      setBusy("png");
      await new Promise((r) => setTimeout(r, 10));
      await exportPng(opts());
      toast.success(t.export.exportedPng);
      onOpenChange(false);
    } catch (e) {
      console.error(e);
      toast.error(t.export.exportFailed);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" /> {t.export.title}
          </DialogTitle>
          <DialogDescription>{t.export.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="export-name">{t.export.name}</Label>
            <Input
              id="export-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={defaultName || t.export.defaultName}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="export-subtitle">{t.export.subtitle}</Label>
            <Textarea
              id="export-subtitle"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder={t.export.subtitlePlaceholder}
              rows={2}
            />
          </div>

          <p className="rounded-lg border border-border/50 bg-muted/30 p-2 text-[11px] text-muted-foreground">
            Tip: configure what to include (segment counts, stitch counts page, symbol descriptions) in the Advanced panel on the right.
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg border border-border/60 p-3">
          <p className="text-xs text-muted-foreground">{hasNoStitch ? t.export.looseLoopNoStitch : t.export.looseLoopHint}</p>
          <Button variant="secondary" onClick={onLooseLoop} disabled={busy !== null || hasNoStitch} className="shrink-0 rounded-full">
            {busy === "ll" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}
            {t.export.exportLooseLoop}
          </Button>
        </div>

        <div className="mt-2 flex flex-wrap justify-end gap-2">
          <Button
            variant="outline"
            onClick={onPng}
            disabled={busy !== null}
            className="rounded-full"
          >
            {busy === "png" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <FileImage className="mr-2 h-4 w-4" />
            )}
            {t.export.exportPng}
          </Button>
          <Button onClick={onPdf} disabled={busy !== null} className="rounded-full">
            {busy === "pdf" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <FileText className="mr-2 h-4 w-4" />
            )}
            {t.export.exportPdf}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
