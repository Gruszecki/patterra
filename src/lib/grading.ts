// Grading regions are non-destructive annotations on top of the chart.
// They mark areas that the (upcoming) sizing/grading engine will treat
// specially: anchors stay fixed, repeat regions can be tiled to grow the
// chart horizontally, growth-rows can be inserted to grow it vertically.
//
// Regions are stored separately from chart pixels and rendered as
// semi-transparent overlays in the grading workspace only.

export type GradingRegionType = "anchor" | "repeat" | "growth";

/**
 * Horizontal alignment for an Anchor region. Controls how the anchor
 * (and the chart cells inside it) is repositioned when the chart's
 * width changes during grading.
 *
 * - left  : anchor stays pinned to its current left offset; new columns
 *           are added on the right.
 * - right : anchor stays pinned to its current right offset; new columns
 *           are added on the left.
 * - center: anchor stays centered; new columns are split symmetrically.
 */
export type AnchorAlignment = "left" | "center" | "right";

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
  /** Horizontal alignment (anchor regions only). */
  alignment?: AnchorAlignment;
  /** Optional free-form metadata for future scaling rules. */
  metadata?: Record<string, unknown>;
}

export const REGION_TYPE_LABEL: Record<GradingRegionType, string> = {
  anchor: "Anchor",
  repeat: "Repeat",
  growth: "Growth",
};

export const ANCHOR_ALIGNMENT_LABEL: Record<AnchorAlignment, string> = {
  left: "Left",
  center: "Center",
  right: "Right",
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

/**
 * Compute the horizontal shift (in cells) that should be applied to the
 * grading workspace when its width changes from `oldCols` to `newCols`.
 *
 * The shift is derived from the first Anchor region's alignment:
 *   - left   → 0   (extra columns added on the right)
 *   - right  → delta (extra columns added on the left, anchor moves right)
 *   - center → delta/2 (split symmetrically)
 *
 * Repeat / Growth regions are intentionally ignored here — only Anchor
 * regions drive layout-preserving width changes for now.
 */
export function computeAnchorShift(
  regions: GradingRegion[],
  oldCols: number,
  newCols: number,
): number {
  const delta = newCols - oldCols;
  if (delta === 0) return 0;
  const anchor = regions.find((r) => r.type === "anchor");
  if (!anchor) return 0;
  const alignment: AnchorAlignment = anchor.alignment ?? "center";
  if (alignment === "left") return 0;
  if (alignment === "right") return delta;
  // Center: split symmetrically. Round toward 0 so growth and shrink are
  // mirrors of each other.
  return delta >= 0 ? Math.floor(delta / 2) : Math.ceil(delta / 2);
}
