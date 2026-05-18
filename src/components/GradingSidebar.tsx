import { useState, useEffect } from "react";
import { Shirt, Info, Trash2, Plus, Check, X } from "lucide-react";
import {
  REGION_TYPE_LABEL,
  REGION_TYPE_STYLE,
  type GradingRegion,
  type GradingRegionType,
  type GradingSize,
} from "@/lib/grading";
import { targetCounts } from "@/lib/grading-resize";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";

interface Props {
  rows: number;
  cols: number;
  hasSelection: boolean;
  regions: GradingRegion[];
  onAssignRegion: (type: GradingRegionType) => void;
  onRemoveRegion: (id: string) => void;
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
  onApplySize: () => void;
}

const REGION_TYPES: GradingRegionType[] = ["anchor", "repeat", "growth"];

const REGION_HINT: Record<GradingRegionType, string> = {
  anchor: "Stays fixed when grading",
  repeat: "Tiles horizontally to grow width",
  growth: "Rows inserted to grow height",
};

/**
 * Right-side sidebar shown while the user is in Grading mode.
 *
 * Lets the user mark areas of the duplicated chart as Anchor / Repeat /
 * Growth regions. Regions are stored separately from chart pixels.
 * Scaling behavior is intentionally not implemented yet.
 */
export function GradingSidebar({
  rows,
  cols,
  hasSelection,
  regions,
  onAssignRegion,
  onRemoveRegion,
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
  onApplySize,
}: Props) {
  const baseWidthCm = (baseConfig.cols * 10) / baseConfig.stitchGauge;
  const baseHeightCm = (baseConfig.rows * 10) / baseConfig.rowGauge;

  return (
    <aside className="flex w-72 shrink-0 flex-col gap-5 overflow-y-auto border-r border-border/60 bg-sidebar/80 p-5 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <Shirt className="h-4 w-4 text-primary" />
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Grading
        </h2>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground/80">
        A non-destructive workspace for sizing variations. Your original chart
        on the main tab is untouched.
      </p>

      <section className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Base size
        </h3>
        <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-xs">
          <dt className="text-muted-foreground">Stitches (W × H)</dt>
          <dd className="text-right font-medium tabular-nums">
            {baseConfig.cols} × {baseConfig.rows}
          </dd>
          <dt className="text-muted-foreground">Physical (W × H)</dt>
          <dd className="text-right font-medium tabular-nums">
            {baseWidthCm.toFixed(1)} × {baseHeightCm.toFixed(1)} cm
          </dd>
          <dt className="text-muted-foreground">Workspace now (W × H)</dt>
          <dd className="text-right font-medium tabular-nums">
            {cols} × {rows}
          </dd>
        </dl>

        <div className="mt-3 border-t border-border/60 pt-3">
          <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Gauge</span>
            <span>per 10 cm</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <label className="flex flex-col gap-1">
              <span className="text-[10px] text-muted-foreground">Stitches / 10 cm</span>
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
              <span className="text-[10px] text-muted-foreground">Rows / 10 cm</span>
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
      </section>

      <section className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Target sizes
          </h3>
          <span className="text-[10px] text-muted-foreground">cm</span>
        </div>
        <p className="mt-1 text-[10px] text-muted-foreground">
          Tap a size to select it, then apply.
        </p>

        {(() => {
          const maxW = Math.max(1, ...sizes.map((s) => s.widthCm));
          const maxH = Math.max(1, ...sizes.map((s) => s.heightCm));
          const PREVIEW_BOX = 56; // px

          return (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {sizes.map((sz) => {
                const isActive = sz.id === activeSizeId;
                const counts = targetCounts(sz.widthCm, sz.heightCm, baseConfig);
                const pw = Math.max(8, (sz.widthCm / maxW) * PREVIEW_BOX);
                const ph = Math.max(8, (sz.heightCm / maxH) * PREVIEW_BOX);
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
                    <button
                      type="button"
                      aria-label="Remove size"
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
                      className="flex items-center justify-center"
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
                <span className="text-[10px] font-medium">Add size</span>
              </button>
            </div>
          );
        })()}

        <div className="mt-3 flex items-center justify-between rounded-md border border-border/60 bg-background/60 px-2.5 py-2 text-xs">
          <span className="text-muted-foreground">Resulting chart</span>
          <span className="font-medium tabular-nums">
            {previewCounts ? `${previewCounts.cols} × ${previewCounts.rows}` : "—"}
          </span>
        </div>

        <button
          type="button"
          disabled={!previewCounts}
          onClick={onApplySize}
          className="mt-2 w-full rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Apply to workspace
        </button>
      </section>

      <section className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Assign region
        </h3>
        <p className="mt-1 text-[11px] text-muted-foreground/80">
          {hasSelection
            ? "Tag the current selection as:"
            : "Select an area on the chart, then tag it as:"}
        </p>
        <div className="mt-3 flex flex-col gap-1.5">
          {REGION_TYPES.map((type) => {
            const style = REGION_TYPE_STYLE[type];
            return (
              <button
                key={type}
                type="button"
                disabled={!hasSelection}
                onClick={() => onAssignRegion(type)}
                className="group flex items-center gap-2.5 rounded-lg border border-border/60 bg-card/60 px-3 py-2 text-left text-xs font-medium text-card-foreground transition-colors hover:bg-card disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span
                  className={`h-3 w-3 shrink-0 rounded-sm ${style.swatch}`}
                  aria-hidden="true"
                />
                <span className="flex-1">
                  <span className="block">{REGION_TYPE_LABEL[type]}</span>
                  <span className="block text-[10px] font-normal text-muted-foreground">
                    {REGION_HINT[type]}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Regions ({regions.length})
        </h3>
        {regions.length === 0 ? (
          <p className="mt-2 text-[11px] text-muted-foreground/70">
            No regions yet.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-1.5">
            {regions.map((rg) => {
              const style = REGION_TYPE_STYLE[rg.type];
              return (
                <li
                  key={rg.id}
                  className="flex items-center gap-2 rounded-md border border-border/60 bg-card/60 px-2 py-1.5 text-xs"
                >
                  <span
                    className={`h-3 w-3 shrink-0 rounded-sm ${style.swatch}`}
                    aria-hidden="true"
                  />
                  <span className="flex-1 truncate">
                    <span className="font-medium">{REGION_TYPE_LABEL[rg.type]}</span>{" "}
                    <span className="text-muted-foreground tabular-nums">
                      {rg.width}×{rg.height}
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label="Remove region"
                    onClick={() => onRemoveRegion(rg.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-dashed border-border/60 bg-card/40 p-4">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Regions are decorative for now. The current resizer stretches the
            chart uniformly by duplicating or dropping rows and columns.
          </p>
        </div>
      </section>

      <button
        type="button"
        onClick={onExitGrading}
        className="mt-auto rounded-lg border border-border/60 bg-card/60 px-3 py-2 text-xs font-medium text-card-foreground transition-colors hover:bg-card"
      >
        Exit grading
      </button>
    </aside>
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
        // allow digits, one comma/dot, empty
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
