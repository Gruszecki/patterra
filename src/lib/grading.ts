// Grading regions are non-destructive annotations on top of the chart.
// They mark areas that the (upcoming) sizing/grading engine will treat
// specially: anchors stay fixed, repeat regions can be tiled to grow the
// chart horizontally, growth-rows can be inserted to grow it vertically.
//
// Regions are stored separately from chart pixels and rendered as
// semi-transparent overlays in the grading workspace only.

export type GradingRegionType = "anchor" | "repeat" | "growth";

/**
 * Where an anchor region sticks when the chart is resized.
 * - center: centered on both axes (default)
 * - center-h / center-v: centered on one axis only (other axis pinned to its source offset)
 * - left / right / top / bottom: pinned to that edge, keeping its source offset from that edge
 */
export type AnchorAlignment =
  | "center"
  | "center-h"
  | "center-v"
  | "left"
  | "right"
  | "top"
  | "bottom";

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
  /** Anchor alignment (only meaningful when type === "anchor"). Defaults to "center". */
  alignment?: AnchorAlignment;
  /** Optional free-form metadata for future scaling rules. */
  metadata?: Record<string, unknown>;
}

export const ANCHOR_ALIGNMENT_LABEL: Record<AnchorAlignment, string> = {
  center: "Center",
  "center-h": "Center horizontal",
  "center-v": "Center vertical",
  left: "Left",
  right: "Right",
  top: "Top",
  bottom: "Bottom",
};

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
  return DEFAULT_SIZE_SCALES.map(({ label, scale }) => ({
    id: createSizeId(),
    label,
    widthCm: Math.max(0.1, round1(baseWidthCm * scale)),
    heightCm: Math.max(0.1, round1(baseHeightCm * scale)),
  }));
}

