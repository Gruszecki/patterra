import { Settings2, FileDown } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { getSymbol, isCustomSymbol, customSymbolText } from "@/lib/symbols";
import { useI18n } from "@/hooks/use-i18n";
import type { SegmentCountMode } from "@/lib/segments";

export interface ExportSettings {
  includeSegmentCounts: boolean;
  includeStitchCountsPage: boolean;
  includeLegend: boolean;
  bwPrint: boolean;
}

interface Props {
  symbols: (string | null)[][];
  segmentMode: SegmentCountMode;
  exportSettings: ExportSettings;
  onExportSettingsChange: (next: ExportSettings) => void;
  symbolDescriptions: Record<string, string>;
  onSymbolDescriptionsChange: (next: Record<string, string>) => void;
}

function collectUsedSymbolIds(symbols: (string | null)[][]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const row of symbols) {
    for (const id of row) {
      if (!id || id === "empty" || seen.has(id)) continue;
      const sym = getSymbol(id);
      if (!sym) continue;
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

export function AdvancedSettingsSidebar({
  symbols,
  segmentMode,
  exportSettings,
  onExportSettingsChange,
  symbolDescriptions,
  onSymbolDescriptionsChange,
}: Props) {
  const { t } = useI18n();
  const usedIds = collectUsedSymbolIds(symbols);

  const setOpt = <K extends keyof ExportSettings>(key: K, value: ExportSettings[K]) =>
    onExportSettingsChange({ ...exportSettings, [key]: value });

  const setDesc = (id: string, value: string) => {
    const next = { ...symbolDescriptions };
    if (value.trim()) next[id] = value;
    else delete next[id];
    onSymbolDescriptionsChange(next);
  };

  return (
    <aside className="flex w-72 shrink-0 flex-col gap-5 overflow-y-auto border-l border-border/60 bg-sidebar/80 p-5 backdrop-blur-sm">
      <div>
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <Settings2 className="h-4 w-4" />
          Advanced
        </h2>
        <p className="mt-1 text-xs text-muted-foreground/80">
          More controls for your pattern.
        </p>
      </div>

      <section className="rounded-2xl border border-border/60 bg-card/60 p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <FileDown className="h-4 w-4 text-primary" />
          Export options
        </div>

        <div className="mt-3 flex flex-col gap-2.5">
          <ToggleRow
            label={t.export.segmentCounts}
            checked={exportSettings.includeSegmentCounts}
            disabled={segmentMode === "off"}
            hint={segmentMode === "off" ? t.export.enableInSidebar : undefined}
            onChange={(v) => setOpt("includeSegmentCounts", v)}
          />
          <ToggleRow
            label={t.export.stitchCountsPage}
            checked={exportSettings.includeStitchCountsPage}
            onChange={(v) => setOpt("includeStitchCountsPage", v)}
          />
          <ToggleRow
            label="Symbols & colors legend"
            checked={exportSettings.includeLegend}
            onChange={(v) => setOpt("includeLegend", v)}
          />
          <ToggleRow
            label="Replace colors with symbols (B&W printing)"
            hint="Each color gets a unique symbol; cells render without color fills."
            checked={exportSettings.bwPrint}
            onChange={(v) => setOpt("bwPrint", v)}
          />
        </div>

        <div className="mt-4 border-t border-border/50 pt-3">
          <div className="text-xs font-medium text-foreground">Symbol descriptions</div>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Appear next to each symbol in the legend.
          </p>
          {usedIds.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-border/50 bg-background/40 p-2 text-[11px] text-muted-foreground">
              No symbols used in the pattern yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {usedIds.map((id) => {
                const sym = getSymbol(id);
                const label = isCustomSymbol(id)
                  ? customSymbolText(id) || "Custom"
                  : sym?.label ?? id;
                const name = isCustomSymbol(id)
                  ? "Custom symbol"
                  : sym?.name ?? "";
                return (
                  <li key={id} className="rounded-lg border border-border/50 bg-background/50 p-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-foreground">{label}</span>
                      <span className="truncate text-[10px] text-muted-foreground">{name}</span>
                    </div>
                    <Input
                      value={symbolDescriptions[id] ?? ""}
                      onChange={(e) => setDesc(id, e.target.value)}
                      placeholder="Description (e.g. knit through back loop)"
                      className="mt-1.5 h-7 text-xs"
                      disabled={!exportSettings.includeLegend}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </aside>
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
    <label className="flex items-start justify-between gap-2 text-xs">
      <span className="leading-tight">
        {label}
        {hint && <span className="block text-[10px] text-muted-foreground">{hint}</span>}
      </span>
      <Switch checked={checked} onCheckedChange={onChange} disabled={disabled} />
    </label>
  );
}
