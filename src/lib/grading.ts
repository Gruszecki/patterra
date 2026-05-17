// Grading regions are non-destructive annotations on top of the chart.
// They mark areas that the (upcoming) sizing/grading engine will treat
// specially: anchors stay fixed, repeat regions can be tiled to grow the
// chart horizontally, growth-rows can be inserted to grow it vertically.
//
// Regions are stored separately from chart pixels and rendered as
// semi-transparent overlays in the grading workspace only.

export type GradingRegionType = "anchor" | "repeat" | "growth";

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
}

let sizeCounter = 0;
export function createSizeId(): string {
  sizeCounter += 1;
  return `s_${Date.now().toString(36)}_${sizeCounter}`;
}

export function defaultGradingSizes(): GradingSize[] {
  return [
    { id: createSizeId(), label: "S", widthCm: 12, heightCm: 14 },
    { id: createSizeId(), label: "M", widthCm: 16, heightCm: 18 },
    { id: createSizeId(), label: "L", widthCm: 20, heightCm: 22 },
    { id: createSizeId(), label: "XL", widthCm: 24, heightCm: 26 },
  ];
}

