import { useState } from "react";
import { Settings2, FileDown, ChevronDown } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { getSymbol, isCustomSymbol, customSymbolText } from "@/lib/symbols";
import { estimateColorName } from "@/lib/color-names";
import { isNoStitch } from "@/lib/palette";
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
  grid: (string | null)[][];
  backgroundColor?: string;
  segmentMode: SegmentCountMode;
  exportSettings: ExportSettings;
  onExportSettingsChange: (next: ExportSettings) => void;
  symbolDescriptions: Record<string, string>;
  onSymbolDescriptionsChange: (next: Record<string, string>) => void;
  colorNames: Record<string, string>;
  onColorNamesChange: (next: Record<string, string>) => void;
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

function collectUsedColors(grid: (string | null)[][], backgroundColor?: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  if (backgroundColor) {
    const bg = backgroundColor.toLowerCase();
    seen.add(bg);
    out.push(bg);
  }
  for (const row of grid) {
    for (const c of row) {
      if (!c) continue;
      const key = c.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(key);
    }
  }
  return out;
}

export function AdvancedSettingsSidebar({
  symbols,
  grid,
  backgroundColor,
  segmentMode,
  exportSettings,
  onExportSettingsChange,
  symbolDescriptions,
  onSymbolDescriptionsChange,
  colorNames,
  onColorNamesChange,
}: Props) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(true);
  const usedIds = collectUsedSymbolIds(symbols);
  const usedColors = collectUsedColors(grid, backgroundColor);

  const setOpt = <K extends keyof ExportSettings>(key: K, value: ExportSettings[K]) =>
    onExportSettingsChange({ ...exportSettings, [key]: value });

  const setDesc = (id: string, value: string) => {
    const next = { ...symbolDescriptions };
    if (value.trim()) next[id] = value;
    else delete next[id];
    onSymbolDescriptionsChange(next);
  };

  const setColorName = (hex: string, value: string) => {
    const next = { ...colorNames };
    const key = hex.toLowerCase();
    if (value.trim()) next[key] = value;
    else delete next[key];
    onColorNamesChange(next);
  };

  return (
    <aside className="flex h-full min-h-0 w-full shrink-0 flex-col gap-5 overflow-y-auto border-l border-border/60 bg-sidebar/80 p-5 backdrop-blur-sm cozy-scrollbar md:w-72">
      <div>
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <Settings2 className="h-4 w-4" />
          {t.advanced.title}
        </h2>
        <p className="mt-1 text-xs text-muted-foreground/80">
          {t.advanced.subtitle}
        </p>
      </div>

      <section className="rounded-2xl border border-border/60 bg-card/60 p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm">
        <Collapsible open={open} onOpenChange={setOpen}>
          <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 text-left">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <FileDown className="h-4 w-4 text-primary" />
              {t.advanced.exportOptions}
            </div>
            <ChevronDown
              className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
            />
          </CollapsibleTrigger>

          <CollapsibleContent>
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
                label={t.advanced.legendLabel}
                checked={exportSettings.includeLegend}
                onChange={(v) => setOpt("includeLegend", v)}
              />
              <ToggleRow
                label={t.advanced.bwLabel}
                hint={t.advanced.bwHint}
                checked={exportSettings.bwPrint}
                onChange={(v) =>
                  onExportSettingsChange({
                    ...exportSettings,
                    bwPrint: v,
                    // Legend is essential when colors are replaced by symbols.
                    includeLegend: v ? true : exportSettings.includeLegend,
                  })
                }
              />
            </div>

            <div className="mt-4 border-t border-border/50 pt-3">
              <div className="text-xs font-medium text-foreground">{t.advanced.colorNames}</div>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {t.advanced.colorNamesHint}
              </p>
              {usedColors.length === 0 ? (
                <p className="mt-3 rounded-lg border border-dashed border-border/50 bg-background/40 p-2 text-[11px] text-muted-foreground">
                  {t.advanced.noColors}
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {usedColors.map((hex) => (
                    <li key={hex} className="flex items-center gap-2 rounded-lg border border-border/50 bg-background/50 p-2">
                      <span
                        className="h-5 w-5 shrink-0 rounded-full border border-border/60"
                        style={{ background: hex }}
                        aria-hidden
                      />
                      <span className="font-mono text-[10px] uppercase text-muted-foreground w-16 shrink-0">
                        {hex}
                      </span>
                      <Input
                        value={colorNames[hex] ?? ""}
                        onChange={(e) => setColorName(hex, e.target.value)}
                        placeholder={
                          isNoStitch(hex)
                            ? t.palette.noStitch
                            : estimateColorName(hex, lang) || t.advanced.colorNamePlaceholder
                        }
                        className="h-7 text-xs"
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-4 border-t border-border/50 pt-3">
              <div className="text-xs font-medium text-foreground">{t.advanced.symbolDescriptions}</div>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {t.advanced.symbolDescHint}
              </p>
              {usedIds.length === 0 ? (
                <p className="mt-3 rounded-lg border border-dashed border-border/50 bg-background/40 p-2 text-[11px] text-muted-foreground">
                  {t.advanced.noSymbols}
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {usedIds.map((id) => {
                    const sym = getSymbol(id);
                    const label = isCustomSymbol(id)
                      ? customSymbolText(id) || t.advanced.customLabel
                      : sym?.label ?? id;
                    const name = isCustomSymbol(id)
                      ? t.advanced.customSymbolName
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
                          placeholder={t.advanced.descPlaceholder}
                          className="mt-1.5 h-7 text-xs"
                          disabled={!exportSettings.includeLegend}
                        />
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

          </CollapsibleContent>
        </Collapsible>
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
