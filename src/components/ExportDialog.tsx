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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useI18n } from "@/hooks/use-i18n";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import type { Guideline } from "@/lib/guidelines";
import type { SegmentCountMode, SegmentSide } from "@/lib/segments";
import { exportPdf, exportPng } from "@/lib/export";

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
}: Props) {
  const { t } = useI18n();
  const [name, setName] = useState(defaultName || "");
  const [subtitle, setSubtitle] = useState("");
  const [includeRowCol, setIncludeRowCol] = useState(true);
  const [includeGuides, setIncludeGuides] = useState(true);
  const [includeSegments, setIncludeSegments] = useState(segmentMode !== "off");
  const [includeLegend, setIncludeLegend] = useState(true);
  const [includeGauge, setIncludeGauge] = useState(true);
  const [includeStitchCountsPage, setIncludeStitchCountsPage] = useState(false);
  const [busy, setBusy] = useState<"pdf" | "png" | null>(null);

  const opts = () => ({
    name: name.trim() || defaultName || t.export.defaultName,
    subtitle,
    config,
    grid,
    symbols,
    guidelines,
    includeRowColLabels: includeRowCol,
    includeGuidelines: includeGuides,
    includeSegmentCounts: includeSegments,
    includeLegend,
    includeGauge,
    includeStitchCountsPage,
    segmentMode,
    segmentSide,
  });

  const onPdf = async () => {
    try {
      setBusy("pdf");
      // Yield to UI before the heavy synchronous render.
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

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-muted/40 p-3 sm:grid-cols-2">
            <ToggleRow label={t.export.rowColLabels} checked={includeRowCol} onChange={setIncludeRowCol} />
            <ToggleRow label={t.export.guidelines} checked={includeGuides} onChange={setIncludeGuides} />
            <ToggleRow
              label={t.export.segmentCounts}
              checked={includeSegments}
              onChange={setIncludeSegments}
              disabled={segmentMode === "off"}
              hint={segmentMode === "off" ? t.export.enableInSidebar : undefined}
            />
            <ToggleRow label={t.export.gauge} checked={includeGauge} onChange={setIncludeGauge} />
            <ToggleRow label={t.export.legend} checked={includeLegend} onChange={setIncludeLegend} />
            <ToggleRow
              label={t.export.stitchCountsPage}
              checked={includeStitchCountsPage}
              onChange={setIncludeStitchCountsPage}
            />
          </div>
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

function ToggleRow({
  label,
  checked,
  onChange,
  disabled,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  hint?: string;
}) {
  return (
    <label className="flex items-start justify-between gap-2 text-sm">
      <span className="leading-tight">
        {label}
        {hint && <span className="block text-[11px] text-muted-foreground">{hint}</span>}
      </span>
      <Switch checked={checked} onCheckedChange={onChange} disabled={disabled} />
    </label>
  );
}
