// Grading regions are non-destructive annotations on top of the chart.
// They mark areas that the (upcoming) sizing/grading engine will treat
// specially: anchors stay fixed, repeat regions can be tiled to grow the
// chart horizontally, growth-rows can be inserted to grow it vertically.
//
// Regions are stored separately from chart pixels and rendered as
// semi-transparent overlays in the grading workspace only.

export type GradingRegionType = "anchor" | "repeat" | "growth";

/**
 * Anchor alignment is grouped so the user can combine compatible options:
 * - Group A (both axes): "center" — exclusive with B and C.
 * - Group B (horizontal): "center-h" | "left" | "right" — at most one.
 * - Group C (vertical):   "center-v" | "top"  | "bottom" — at most one.
 *
 * Either set Group A alone, OR zero/one from B + zero/one from C.
 */
export type AnchorHorizontal = "center-h" | "left" | "right";
export type AnchorVertical = "center-v" | "top" | "bottom";
export type AnchorAlignmentOption = "center" | AnchorHorizontal | AnchorVertical;

export interface AnchorAlignment {
  /** When set to "center", the anchor is centered on both axes. */
  both?: "center";
  horizontal?: AnchorHorizontal;
  vertical?: AnchorVertical;
}

export function defaultAnchorAlignment(): AnchorAlignment {
  return { both: "center" };
}

export function isAlignmentOptionActive(
  a: AnchorAlignment | undefined,
  opt: AnchorAlignmentOption,
): boolean {
  const al = a ?? defaultAnchorAlignment();
  if (opt === "center") return al.both === "center";
  if (opt === "center-h" || opt === "left" || opt === "right") return al.horizontal === opt;
  return al.vertical === opt;
}

/** Toggle one option while preserving group exclusivity rules. */
export function toggleAlignmentOption(
  a: AnchorAlignment | undefined,
  opt: AnchorAlignmentOption,
): AnchorAlignment {
  const cur = a ?? defaultAnchorAlignment();
  const active = isAlignmentOptionActive(cur, opt);
  if (opt === "center") {
    // Selecting center clears axis options. Re-clicking it keeps center.
    return { both: "center" };
  }
  const next: AnchorAlignment = {
    horizontal: cur.horizontal,
    vertical: cur.vertical,
  };
  if (opt === "center-h" || opt === "left" || opt === "right") {
    next.horizontal = active ? undefined : opt;
  } else {
    next.vertical = active ? undefined : opt;
  }
  if (!next.horizontal && !next.vertical) return defaultAnchorAlignment();
  return next;
}

export const ANCHOR_OPTION_LABEL: Record<AnchorAlignmentOption, string> = {
  center: "Center (both axes)",
  "center-h": "Center horizontally",
  left: "Pin to left",
  right: "Pin to right",
  "center-v": "Center vertically",
  top: "Pin to top",
  bottom: "Pin to bottom",
};

export function describeAlignment(a: AnchorAlignment | undefined): string {
  const al = a ?? defaultAnchorAlignment();
  if (al.both === "center") return "Center";
  const parts: string[] = [];
  if (al.horizontal) parts.push(ANCHOR_OPTION_LABEL[al.horizontal]);
  if (al.vertical) parts.push(ANCHOR_OPTION_LABEL[al.vertical]);
  return parts.length > 0 ? parts.join(" + ") : "Center";
}

export type RepeatMode = "fill" | "whole";

export interface RepeatRegionConfig {
  /** Which axes the pattern repeats along. */
  direction: { horizontal: boolean; vertical: boolean };
  /**
   * Per-axis tile mode.
   * "fill": tile until the new canvas extent is reached (last tile may be partial).
   * "whole": only add whole repetitions of the source content (no partial tile).
   */
  mode: { horizontal: RepeatMode; vertical: RepeatMode };
}

export function defaultRepeatConfig(): RepeatRegionConfig {
  return {
    direction: { horizontal: true, vertical: false },
    mode: { horizontal: "fill", vertical: "fill" },
  };
}

/** Backward-compatible read of the per-axis mode (handles legacy string `mode`). */
export function repeatModeForAxis(
  cfg: RepeatRegionConfig,
  axis: "horizontal" | "vertical",
): RepeatMode {
  const m = cfg.mode as unknown;
  if (typeof m === "string") return (m as RepeatMode) ?? "fill";
  if (m && typeof m === "object") {
    return (m as { horizontal?: RepeatMode; vertical?: RepeatMode })[axis] ?? "fill";
  }
  return "fill";
}

export interface GradingRegion {
  id: string;
  type: GradingRegionType;
  /** Top-left column, in grid cells. */
  x: number;
  /** Top-left row, in grid cells. */
  y: number;
  /** Width in cells (>= 1). */
  width: number;
  /** Height in cells (>= 1). */
  height: number;
  /** Anchor alignment (only meaningful when type === "anchor"). Defaults to center. */
  alignment?: AnchorAlignment;
  /** Repeat configuration (only meaningful when type === "repeat"). */
  repeat?: RepeatRegionConfig;
  /** Optional free-form metadata for future scaling rules. */
  metadata?: Record<string, unknown>;
}

export const REGION_TYPE_LABEL: Record<GradingRegionType, string> = {
  anchor: "Anchor",
  repeat: "Repeat",
  growth: "Growth",
};

// Tailwind-compatible color tokens for each region kind.
// Tuned to read as a clear, semi-transparent overlay over the chart.
export const REGION_TYPE_STYLE: Record<
  GradingRegionType,
  { fill: string; border: string; label: string; swatch: string }
> = {
  anchor: {
    fill: "bg-purple-500/20",
    border: "border-purple-500/70",
    label: "bg-purple-600 text-white",
    swatch: "bg-purple-500",
  },
  repeat: {
    fill: "bg-blue-500/20",
    border: "border-blue-500/70",
    label: "bg-blue-600 text-white",
    swatch: "bg-blue-500",
  },
  growth: {
    fill: "bg-emerald-500/20",
    border: "border-emerald-500/70",
    label: "bg-emerald-600 text-white",
    swatch: "bg-emerald-500",
  },
};

let regionCounter = 0;
export function createRegionId(): string {
  regionCounter += 1;
  return `r_${Date.now().toString(36)}_${regionCounter}`;
}

// Target sizes the user wants to grade the base chart into. Each size is a
// real physical measurement; the resampler converts cm → stitches via gauge.
export interface GradingSize {
  id: string;
  label: string;
  widthCm: number;
  heightCm: number;
  // Target dimensions snapshot — the user-entered values that define the
  // canonical chart for this size. `widthCm`/`heightCm` may drift away from
  // these when the user manually resizes the canvas; revert restores them.
  baseWidthCm: number;
  baseHeightCm: number;
}

let sizeCounter = 0;
export function createSizeId(): string {
  sizeCounter += 1;
  return `s_${Date.now().toString(36)}_${sizeCounter}`;
}

/** Sentinel id for the non-editable "Original" entry in the target sizes grid. */
export const ORIGINAL_SIZE_ID = "__original__";

// Default sizing ladder relative to the base (M) chart. S is ~25% smaller,
// L is ~25% larger, XL ~50% larger. Both axes scale together so the aspect
// ratio of the chart is preserved.
const DEFAULT_SIZE_SCALES: Array<{ label: string; scale: number }> = [
  { label: "S", scale: 0.75 },
  { label: "M", scale: 1.0 },
  { label: "L", scale: 1.25 },
  { label: "XL", scale: 1.5 },
];

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function defaultGradingSizes(baseWidthCm: number, baseHeightCm: number): GradingSize[] {
  return DEFAULT_SIZE_SCALES.map(({ label, scale }) => {
    // M (scale=1) must exactly match the original pattern; only round the
    // scaled sizes so they don't carry awkward floating-point precision.
    const w = scale === 1 ? baseWidthCm : Math.max(0.1, round1(baseWidthCm * scale));
    const h = scale === 1 ? baseHeightCm : Math.max(0.1, round1(baseHeightCm * scale));
    return {
      id: createSizeId(),
      label,
      widthCm: w,
      heightCm: h,
      baseWidthCm: w,
      baseHeightCm: h,
    };
  });
}

export function defaultGradingSizeDimensions(
  baseWidthCm: number,
  baseHeightCm: number,
  label: string,
): { widthCm: number; heightCm: number } | null {
  const preset = DEFAULT_SIZE_SCALES.find(
    (s) => s.label.toLowerCase() === label.trim().toLowerCase(),
  );
  if (!preset) return null;
  return {
    widthCm:
      preset.scale === 1 ? baseWidthCm : Math.max(0.1, round1(baseWidthCm * preset.scale)),
    heightCm:
      preset.scale === 1 ? baseHeightCm : Math.max(0.1, round1(baseHeightCm * preset.scale)),
  };
}

