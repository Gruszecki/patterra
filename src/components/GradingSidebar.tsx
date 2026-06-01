import { useState, useEffect, type ReactNode } from "react";
import { Shirt, Info, Trash2, Plus, Check, X, ChevronDown, Ruler, Eye, EyeOff, RefreshCw } from "lucide-react";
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
import {
  REGION_TYPE_STYLE,
  describeAlignment,
  ORIGINAL_SIZE_ID,
  type GradingRegion,
  type GradingRegionType,
  type GradingSize,
} from "@/lib/grading";
import { targetCounts } from "@/lib/grading-resize";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import { useI18n } from "@/hooks/use-i18n";


interface Props {
  rows: number;
  cols: number;
  hasSelection: boolean;
  regions: GradingRegion[];
  /** Activate the dedicated region drawing tool (Anchor / Repeat / Growth). */
  onActivateRegionTool: (type: GradingRegionType) => void;
  /** The grading region type currently active as a draw tool, if any. */
  activeRegionTool: GradingRegionType | null;
  onRemoveRegion: (id: string) => void;
  onSelectRegion?: (id: string) => void;
  activeRegionId?: string | null;
  onExitGrading: () => void;

  // Sizes
  baseConfig: CanvasConfig;
  onUpdateBaseGauge: (patch: Partial<Pick<CanvasConfig, "stitchGauge" | "rowGauge">>) => void;
  sizes: GradingSize[];
  activeSizeId: string | null;
  previewCounts: { cols: number; rows: number } | null;
  onSelectSize: (id: string) => void;
  onAddSize: () => void;
  onUpdateSize: (id: string, patch: Partial<Omit<GradingSize, "id">>) => void;
  onRemoveSize: (id: string) => void;
  rulerActive?: boolean;
  onToggleRuler?: () => void;
  regionVisibility?: Record<GradingRegionType, boolean>;
  onToggleRegionVisibility?: (type: GradingRegionType) => void;
  /** Per-size edit status. Keyed by size id; missing entries = pristine. */
  sizeChartStatus?: Record<string, { dirty: boolean; outOfSync: boolean }>;
  /** Regenerate this size from the current Original + regions. */
  onRevertSize?: (id: string) => void;
}

// Growth is intentionally hidden from the UI for now. Existing growth
// regions in saved files still render, but cannot be created.
const REGION_TYPES: GradingRegionType[] = ["anchor", "repeat"];


export function GradingSidebar({
  rows,
  cols,
  hasSelection: _hasSelection,
  regions,
  onActivateRegionTool,
  activeRegionTool,
  onRemoveRegion,
  onSelectRegion,
  activeRegionId,
  onExitGrading,
  baseConfig,
  onUpdateBaseGauge,
  sizes,
  activeSizeId,
  previewCounts,
  onSelectSize,
  onAddSize,
  onUpdateSize,
  onRemoveSize,
  rulerActive = false,
  onToggleRuler,
  regionVisibility,
  onToggleRegionVisibility,
  sizeChartStatus,
  onRevertSize,
}: Props) {
  const { t } = useI18n();
  const REGION_LABEL: Record<GradingRegionType, string> = {
    anchor: t.grading.anchorLabel,
    repeat: t.grading.repeatLabel,
    growth: t.grading.growthLabel,
  };
  const REGION_HINT: Record<GradingRegionType, string> = {
    anchor: t.grading.anchorHint,
    repeat: t.grading.repeatHint,
    growth: t.grading.growthHint,
  };
  const baseWidthCm = (baseConfig.cols * 10) / baseConfig.stitchGauge;
  const baseHeightCm = (baseConfig.rows * 10) / baseConfig.rowGauge;
  const isOriginalActive = activeSizeId === ORIGINAL_SIZE_ID;
  const canAssign = isOriginalActive;

  return (
    <aside className="flex w-72 shrink-0 flex-col gap-3 overflow-y-auto border-l border-border/60 bg-sidebar/80 p-5 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <Shirt className="h-4 w-4 text-primary" />
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {t.grading.title}
        </h2>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground/80">
        {t.grading.subtitle}
      </p>

      <Section title={t.grading.baseSize} defaultOpen>
        <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-xs">
          <dt className="text-muted-foreground">{t.grading.stitchesWH}</dt>
          <dd className="text-right font-medium tabular-nums">
            {baseConfig.cols} × {baseConfig.rows}
          </dd>
          <dt className="text-muted-foreground">{t.grading.physicalWH}</dt>
          <dd className="text-right font-medium tabular-nums">
            {baseWidthCm.toFixed(1)} × {baseHeightCm.toFixed(1)} cm
          </dd>
        </dl>

        <div className="mt-3 border-t border-border/60 pt-3">
          <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span>{t.grading.gauge}</span>
            <span>{t.grading.per10cm}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <label className="flex flex-col gap-1">
              <span className="text-[10px] text-muted-foreground">{t.grading.stitchesLabel}</span>
              <input
                type="number"
                min={1}
                step={1}
                value={baseConfig.stitchGauge}
                onChange={(e) =>
                  onUpdateBaseGauge({ stitchGauge: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full rounded border border-border/60 bg-background px-2 py-1 text-right text-xs tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[10px] text-muted-foreground">{t.grading.rowsLabel}</span>
              <input
                type="number"
                min={1}
                step={1}
                value={baseConfig.rowGauge}
                onChange={(e) =>
                  onUpdateBaseGauge({ rowGauge: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full rounded border border-border/60 bg-background px-2 py-1 text-right text-xs tabular-nums"
              />
            </label>
          </div>
        </div>
      </Section>

      <Section title={t.grading.measure} defaultOpen>
        <button
          type="button"
          onClick={onToggleRuler}
          aria-pressed={rulerActive}
          className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
            rulerActive
              ? "border-primary/70 bg-primary/10 text-foreground ring-1 ring-primary/40"
              : "border-border/60 bg-card/60 text-card-foreground hover:bg-card"
          }`}
        >
          <Ruler className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="flex-1">
            <span className="block">{t.grading.ruler}</span>
            <span className="block text-[10px] font-normal text-muted-foreground">
              {t.grading.rulerHint}
            </span>
          </span>
        </button>
      </Section>

      <Section title={t.grading.assignRegion} defaultOpen>
        <p className="text-[11px] text-muted-foreground/80">
          {!isOriginalActive
            ? t.grading.selectOriginalHint
            : activeRegionTool
            ? activeRegionTool === "anchor"
              ? t.grading.defineAnchorHint
              : t.grading.defineRegionHint(REGION_LABEL[activeRegionTool].toLowerCase())
            : t.grading.pickRegionHint}
        </p>
        <div className="mt-3 flex flex-col gap-1.5">
          {REGION_TYPES.map((type) => {
            const style = REGION_TYPE_STYLE[type];
            const isToolActive = activeRegionTool === type;
            const isVisible = regionVisibility ? regionVisibility[type] : true;
            return (
              <div key={type} className="flex items-stretch gap-1">
                <button
                  type="button"
                  disabled={!canAssign}
                  onClick={() => onActivateRegionTool(type)}
                  aria-pressed={isToolActive}
                  className={`group flex flex-1 items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                    isToolActive
                      ? "border-primary/70 bg-primary/10 text-foreground ring-1 ring-primary/40"
                      : "border-border/60 bg-card/60 text-card-foreground hover:bg-card"
                  } ${!isVisible ? "opacity-60" : ""}`}
                >
                  <span
                    className={`h-3 w-3 shrink-0 rounded-sm ${style.swatch}`}
                    aria-hidden="true"
                  />
                  <span className="flex-1">
                    <span className="block">{REGION_LABEL[type]}</span>
                    <span className="block text-[10px] font-normal text-muted-foreground">
                      {REGION_HINT[type]}
                    </span>
                  </span>
                </button>
                {onToggleRegionVisibility && (
                  <button
                    type="button"
                    onClick={() => onToggleRegionVisibility(type)}
                    aria-pressed={isVisible}
                    aria-label={isVisible ? `Hide ${REGION_LABEL[type]} regions` : `Show ${REGION_LABEL[type]} regions`}
                    title={isVisible ? `Hide ${REGION_LABEL[type]} regions` : `Show ${REGION_LABEL[type]} regions`}
                    className={`flex w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      isVisible
                        ? "border-border/60 bg-card/60 text-foreground hover:bg-card"
                        : "border-border/60 bg-transparent text-muted-foreground hover:bg-card/60"
                    }`}
                  >
                    {isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </Section>

      <Section title={t.grading.regionsCount(regions.length)} defaultOpen>
        {regions.length === 0 ? (
          <p className="text-[11px] text-muted-foreground/70">{t.grading.noRegions}</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {regions.map((rg) => {
              const style = REGION_TYPE_STYLE[rg.type];
              const isAnchor = rg.type === "anchor";
              const isActive = rg.id === activeRegionId;
              return (
                <li
                  key={rg.id}
                  className={`flex items-center gap-2 rounded-md border bg-card/60 px-2 py-1.5 text-xs transition-colors ${
                    isActive ? "border-primary/70 ring-1 ring-primary/40" : "border-border/60"
                  } ${onSelectRegion ? "cursor-pointer hover:bg-card" : ""}`}
                  onClick={onSelectRegion ? () => onSelectRegion(rg.id) : undefined}
                >
                  <span
                    className={`h-3 w-3 shrink-0 rounded-sm ${style.swatch}`}
                    aria-hidden="true"
                  />
                  <span className="flex-1 truncate">
                    <span className="font-medium">{REGION_LABEL[rg.type]}</span>{" "}
                    <span className="text-muted-foreground tabular-nums">
                      {rg.width}×{rg.height}
                    </span>
                    {isAnchor && (
                      <span className="ml-1 text-[10px] text-muted-foreground">
                        · {describeAlignment(rg.alignment)}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    aria-label={t.grading.removeRegion}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveRegion(rg.id);
                    }}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <Section title={t.grading.targetSizes} defaultOpen rightHint="cm">
        <p className="text-[10px] text-muted-foreground">
          {t.grading.tapToApply}
        </p>




        {(() => {
          const customMaxW = Math.max(1, baseWidthCm, ...sizes.map((s) => s.widthCm));
          const customMaxH = Math.max(1, baseHeightCm, ...sizes.map((s) => s.heightCm));
          const PREVIEW_BOX = 56; // px

          return (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {/* Original tile — non-editable, derived from chart */}
              {(() => {
                const isActive = activeSizeId === ORIGINAL_SIZE_ID;
                const pw = Math.max(8, (baseWidthCm / customMaxW) * PREVIEW_BOX);
                const ph = Math.max(8, (baseHeightCm / customMaxH) * PREVIEW_BOX);
                return (
                  <div
                    key="__original__"
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectSize(ORIGINAL_SIZE_ID)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectSize(ORIGINAL_SIZE_ID);
                      }
                    }}
                    className={`group relative flex aspect-square cursor-pointer flex-col items-center justify-between rounded-xl border p-2 text-center transition-colors ${
                      isActive
                        ? "border-primary/70 bg-primary/10 ring-1 ring-primary/40"
                        : "border-border/60 bg-card/60 hover:bg-card"
                    }`}
                  >
                    {isActive && (
                      <Check className="absolute left-1.5 top-1.5 h-3 w-3 text-primary" />
                    )}
                    <div className="text-xs font-semibold text-foreground">{t.grading.original}</div>
                    <div
                      className="flex items-center justify-center"
                      style={{ width: PREVIEW_BOX, height: PREVIEW_BOX }}
                    >
                      <div
                        className={`rounded-sm transition-colors ${
                          isActive
                            ? "bg-primary/60 ring-1 ring-primary"
                            : "bg-muted-foreground/40 group-hover:bg-muted-foreground/60"
                        }`}
                        style={{ width: pw, height: ph }}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="flex w-full flex-col gap-0.5">
                      <div className="text-[10px] tabular-nums text-foreground">
                        {baseWidthCm.toFixed(1)} × {baseHeightCm.toFixed(1)}
                      </div>
                      <div className="text-[9px] tabular-nums text-muted-foreground">
                        {baseConfig.cols} × {baseConfig.rows} st
                      </div>
                    </div>
                  </div>
                );
              })()}

              {sizes.map((sz) => {
                const isActive = sz.id === activeSizeId;
                const counts = targetCounts(sz.widthCm, sz.heightCm, baseConfig);
                const pw = Math.max(8, (sz.widthCm / customMaxW) * PREVIEW_BOX);
                const ph = Math.max(8, (sz.heightCm / customMaxH) * PREVIEW_BOX);
                const status = sizeChartStatus?.[sz.id];
                const dirty = !!status?.dirty;
                const outOfSync = !!status?.outOfSync;
                const dotTitle = dirty
                  ? outOfSync
                    ? "Edited · out of sync since Original changed"
                    : "Edited"
                  : "";
                return (
                  <div
                    key={sz.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectSize(sz.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectSize(sz.id);
                      }
                    }}
                    className={`group relative flex aspect-square cursor-pointer flex-col items-center justify-between rounded-xl border p-2 text-center transition-colors ${
                      isActive
                        ? "border-primary/70 bg-primary/10 ring-1 ring-primary/40"
                        : "border-border/60 bg-card/60 hover:bg-card"
                    }`}
                  >
                    {isActive && (
                      <Check className="absolute left-1.5 top-1.5 h-3 w-3 text-primary" />
                    )}
                    {dirty && (
                      <div
                        className={`absolute ${isActive ? "left-5" : "left-1.5"} top-1.5 flex items-center gap-1`}
                      >
                        <span
                          title={dotTitle}
                          aria-label={dotTitle}
                          className={`h-1.5 w-1.5 rounded-full ${
                            outOfSync ? "bg-amber-500" : "bg-primary"
                          }`}
                        />
                        {onRevertSize && (
                          <RegenerateButton
                            sizeLabel={sz.label}
                            onConfirm={() => onRevertSize(sz.id)}
                          />
                        )}
                      </div>
                    )}
                    <button
                      type="button"
                      aria-label={t.grading.removeSize}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveSize(sz.id);
                      }}
                      className="absolute right-1 top-1 rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                    >
                      <X className="h-3 w-3" />
                    </button>

                    <input
                      value={sz.label}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => onUpdateSize(sz.id, { label: e.target.value })}
                      className="w-12 rounded bg-transparent text-center text-xs font-semibold text-foreground outline-none focus:bg-background/60"
                    />

                    <div
                      className="relative flex items-center justify-center"
                      style={{ width: PREVIEW_BOX, height: PREVIEW_BOX }}
                    >
                      <div
                        className={`rounded-sm transition-colors ${
                          isActive
                            ? "bg-primary/60 ring-1 ring-primary"
                            : "bg-muted-foreground/30 group-hover:bg-muted-foreground/50"
                        }`}
                        style={{ width: pw, height: ph }}
                        aria-hidden="true"
                      />
                    </div>


                    <div className="flex w-full flex-col gap-0.5">
                      <div
                        className="flex items-center justify-center gap-0.5 text-[10px] tabular-nums text-foreground"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <CmInput
                          value={sz.widthCm}
                          onCommit={(v) => onUpdateSize(sz.id, { widthCm: v })}
                          className="w-8 text-right"
                        />
                        <span className="text-muted-foreground">×</span>
                        <CmInput
                          value={sz.heightCm}
                          onCommit={(v) => onUpdateSize(sz.id, { heightCm: v })}
                          className="w-8 text-left"
                        />
                      </div>
                      <div className="text-[9px] tabular-nums text-muted-foreground">
                        {counts.cols} × {counts.rows} st
                      </div>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={onAddSize}
                className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border/70 bg-transparent text-muted-foreground transition-colors hover:border-primary/60 hover:bg-card/60 hover:text-foreground"
              >
                <Plus className="h-4 w-4" />
                <span className="text-[10px] font-medium">{t.grading.addSize}</span>
              </button>
            </div>
          );
        })()}

        <div className="mt-3 flex items-center justify-between rounded-md border border-border/60 bg-background/60 px-2.5 py-2 text-xs">
          <span className="text-muted-foreground">{t.grading.resultingChart}</span>
          <span className="font-medium tabular-nums">
            {previewCounts ? `${previewCounts.cols} × ${previewCounts.rows}` : "—"}
          </span>
        </div>

      </Section>

      <section className="rounded-2xl border border-dashed border-border/60 bg-card/40 p-4">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            {t.grading.workspaceNow(cols, rows)}
          </p>
        </div>
      </section>


      <button
        type="button"
        onClick={onExitGrading}
        className="mt-auto rounded-lg border border-border/60 bg-card/60 px-3 py-2 text-xs font-medium text-card-foreground transition-colors hover:bg-card"
      >
        {t.grading.exitGrading}
      </button>
    </aside>
  );
}

function Section({
  title,
  children,
  defaultOpen = true,
  rightHint,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  rightHint?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-2xl border border-border/60 bg-card/70 shadow-[var(--shadow-soft)] backdrop-blur-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left transition-colors hover:bg-card/60"
        aria-expanded={open}
      >
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h3>
        <div className="flex items-center gap-2">
          {rightHint && (
            <span className="text-[10px] text-muted-foreground">{rightHint}</span>
          )}
          <ChevronDown
            className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${
              open ? "" : "-rotate-90"
            }`}
          />
        </div>
      </button>
      {open && <div className="px-4 pb-4">{children}</div>}
    </section>
  );
}

function CmInput({
  value,
  onCommit,
  className = "",
}: {
  value: number;
  onCommit: (v: number) => void;
  className?: string;
}) {
  const [draft, setDraft] = useState<string>(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(String(value));
  }, [value, focused]);

  return (
    <input
      type="text"
      inputMode="decimal"
      value={draft}
      onFocus={() => setFocused(true)}
      onChange={(e) => {
        const raw = e.target.value;
        if (/^[0-9]*[.,]?[0-9]*$/.test(raw)) setDraft(raw);
      }}
      onBlur={() => {
        setFocused(false);
        const normalized = draft.replace(",", ".");
        const n = parseFloat(normalized);
        if (!isFinite(n) || n <= 0) {
          setDraft(String(value));
        } else {
          const clamped = Math.max(0.1, n);
          onCommit(clamped);
          setDraft(String(clamped));
        }
      }}
      className={`rounded bg-transparent outline-none focus:bg-background/60 ${className}`}
    />
  );
}

function RegenerateButton({
  sizeLabel,
  onConfirm,
}: {
  sizeLabel: string;
  onConfirm: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label="Regenerate from Original"
        title="Regenerate from Original (discards manual edits)"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100"
      >
        <RefreshCw className="h-2.5 w-2.5" />
      </button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent onClick={(e) => e.stopPropagation()}>
          <AlertDialogHeader>
            <AlertDialogTitle>Regenerate “{sizeLabel}” from Original?</AlertDialogTitle>
            <AlertDialogDescription>
              This will rebuild the chart for this size from the Original chart and
              your current regions. Any manual edits made to this size will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirm}>Regenerate</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
