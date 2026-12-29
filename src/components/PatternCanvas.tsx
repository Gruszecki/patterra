import { isNoStitch, drawNoStitchCell, NO_STITCH_FILL } from "@/lib/palette";
import { strokeCells, touchStrokeStarted, type StrokeCell } from "@/lib/brush-stroke";
import { canvasPixelBounds } from "@/lib/canvas-pixel-bounds";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Anchor,
  CopyPlus,
  FlipHorizontal,
  FlipVertical,
  Layers,
  Maximize2,
  Minus,
  Move,
  Plus,
  RotateCw,
  Trash2,
} from "lucide-react";
import type { CanvasConfig } from "./CanvasConfigPanel";
import { isCellSelected, isRegionTool, normalizeSelection, regionTypeFromTool, scaleStamp, tileStamp, type Selection, type Tool } from "@/lib/tools";
import { RectangleOverlay } from "./RectangleOverlay";
import type { Rectangle } from "@/lib/rectangle";
import { TextOverlay } from "./TextOverlay";
import type { TextObject } from "@/lib/text-rasterize";
import type { LayerMode } from "@/lib/layers";
import { REGION_TYPE_LABEL, REGION_TYPE_STYLE, defaultAnchorAlignment, defaultRepeatConfig, type AnchorAlignment, type GradingRegion, type RepeatRegionConfig } from "@/lib/grading";
import { RegionFloatingMenu } from "./RegionFloatingMenu";
import { useUnits, formatLengthPair } from "@/lib/units";
import { PanJoystick } from "@/components/PanJoystick";
import { Button } from "@/components/ui/button";
import { MovableSelectionBar } from "@/components/MovableSelectionBar";
import { isPatternClipped, nextJoystickVisibility } from "@/lib/mobile-canvas-controls";
import { useIsMobile } from "@/hooks/use-mobile";
import { findSpanningRuns, getSymbol, readableInk } from "@/lib/symbols";
import { drawSpanningSymbol, drawSymbolById, isSpanningDraw } from "@/lib/symbol-paths";
import { RowSegmentCounts } from "./RowSegmentCounts";
import { ColumnRuler, RowRuler } from "./CanvasRulers";
import type { SegmentCountMode, SegmentSide } from "@/lib/segments";
import {
  type Guideline,
  constrainEndpoint,
  distancePointToSegment,
  makeGuidelineId,
  snapToIntersection,
} from "@/lib/guidelines";
import { isGuidelineTool } from "@/lib/tools";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

const ZOOM_MIN = 0.25;
const ZOOM_MAX = 6;
const ZOOM_STEP = 1.2;
const clampZoom = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));

// Parse #rrggbb / #rgb → {r,g,b}. Returns null on failure.
function parseHex(hex: string): { r: number; g: number; b: number } | null {
  if (!hex) return null;
  let h = hex.trim().replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (h.length !== 6) return null;
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return null;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

// Build a soft hover tint from the selected color. Falls back to pastel pink
// when the color is too light (near-white) or unparseable.
function hoverTintFromColor(color: string): { bg: string; ring: string } {
  const FALLBACK = {
    bg: "rgba(244, 143, 177, 0.4)",
    ring: "rgba(244, 143, 177, 0.8)",
  };
  const rgb = parseHex(color);
  if (!rgb) return FALLBACK;
  const lum = 0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b;
  if (lum > 235) return FALLBACK;
  // Lighten by mixing 10% toward white — keeps the tint vibrant.
  const mix = (c: number) => Math.round(c + (255 - c) * 0.1);
  const r = mix(rgb.r);
  const g = mix(rgb.g);
  const b = mix(rgb.b);
  return {
    bg: `rgba(${r}, ${g}, ${b}, 0.4)`,
    ring: `rgba(${r}, ${g}, ${b}, 0.8)`,
  };
}

interface Props {
  rectangle: Rectangle | null;
  onRectangleCommit: (shape: Rectangle, fresh: boolean) => void;
  onRectangleFinish: () => void;
  onRectangleRemove: () => void;
  config: CanvasConfig;
  onResize: (nextRows: number, nextCols: number, dRowOffset: number, dColOffset: number) => void;
  grid: (string | null)[][];
  symbols: (string | null)[][];
  tool: Tool;
  /** When true, the chart-side tools (select / brush / etc) are disabled
   *  on the canvas. Only region tools and existing region overlay handles stay
   *  interactive. */
  gradingMode?: boolean;
  /** True while another tab (Preview/Templates) covers the chart; hides screen-edge controls. */
  covered?: boolean;
  /** Cells outside a garment template shape (true = locked). */
  outsideMask?: boolean[][] | null;
  mode: LayerMode;
  selectedColor: string;
  onCellInteract: (row: number, col: number, isDrag: boolean) => void;
  onStrokeInteract: (cells: StrokeCell[], isDrag: boolean) => void;
  selection: Selection | null;
  duplicatedSelection?: boolean;
  onSelectionChange: (sel: Selection | null) => void;
  /** Snapshot the current state into history before a live selection drag
   * begins so undo can return to the pre-drag selection rectangle. */
  onBeginSelectionStep: () => void;
  onDeleteSelection: () => void;
  onCopySelection: () => void;
  onDuplicateSelection: () => void;
  onTransformSelection: (kind: "flipH" | "flipV" | "rotateCW") => void;
  onMoveSelection: (dRow: number, dCol: number) => void;
  onResizeSelection: (newSel: Selection, mode?: "scale" | "tile") => void;
  includeBackground: boolean;
  onIncludeBackgroundChange: (next: boolean) => void;
  pasteMode: boolean;
  pasteStampSize: { rows: number; cols: number } | null;
  onPasteHover: (row: number | null, col: number | null) => void;
  onPasteCommit: (row: number, col: number) => void;
  pasteHover: { row: number; col: number } | null;
  pastePreview: (string | null)[][] | null;
  pasteSymbolPreview?: (string | null)[][] | null;
  textObject: TextObject | null;
  onTextObjectChange: (next: TextObject | null) => void;
  onTextPlace: (cx: number, cy: number) => void;
  onTextConfirm: () => void;
  onTextCancel: () => void;
  segmentMode: SegmentCountMode;
  segmentSide: SegmentSide;
  guidelines: Guideline[];
  selectedGuidelineId: string | null;
  onGuidelinesChange: (next: Guideline[]) => void;
  onSelectGuideline: (id: string | null) => void;
  /** Grading-mode overlays. Only rendered when provided. */
  gradingRegions?: GradingRegion[];
  /** Currently selected region id — shows the floating menu. */
  activeRegionId?: string | null;
  /** Click handler for a region overlay (all region types are interactive). */
  onRegionClick?: (id: string) => void;
  /** Update anchor alignment from the floating menu. */
  onAnchorAlignmentChange?: (id: string, alignment: AnchorAlignment) => void;
  /** Update repeat config from the floating menu. */
  onRepeatConfigChange?: (id: string, repeat: RepeatRegionConfig) => void;
  /** Delete the currently active region (called from the floating menu). */
  onDeleteActiveRegion?: () => void;
  /** Close the floating region menu. */
  onRegionMenuClose?: () => void;
  /** Commit a region rectangle drawn with one of the region tools. */
  onRegionDraftCommit?: (
    type: "anchor" | "repeat" | "growth",
    rect: { x: number; y: number; width: number; height: number },
  ) => void;
  /** Commit a region resize from one of the 8 handles on an existing region. */
  onRegionResize?: (
    id: string,
    rect: { x: number; y: number; width: number; height: number },
  ) => void;
}

export function PatternCanvas({
  rectangle, onRectangleCommit, onRectangleFinish, onRectangleRemove,
  config,
  onResize,
  grid,
  symbols,
  tool,
  gradingMode = false,
  covered = false,
  outsideMask = null,
  mode,
  selectedColor,
  onCellInteract,
  onStrokeInteract,
  selection,
  duplicatedSelection = false,
  onSelectionChange,
  onBeginSelectionStep,
  onDeleteSelection,
  onCopySelection,
  onDuplicateSelection,
  onTransformSelection,
  onMoveSelection,
  onResizeSelection,
  includeBackground,
  onIncludeBackgroundChange,
  pasteMode,
  pasteStampSize,
  onPasteHover,
  onPasteCommit,
  pasteHover,
  pastePreview,
  pasteSymbolPreview,
  textObject,
  onTextObjectChange,
  onTextPlace,
  onTextConfirm,
  onTextCancel,
  segmentMode,
  segmentSide,
  guidelines,
  selectedGuidelineId,
  onGuidelinesChange,
  onSelectGuideline,
  gradingRegions,
  activeRegionId,
  onRegionClick,
  onAnchorAlignmentChange,
  onRepeatConfigChange,
  onDeleteActiveRegion,
  onRegionMenuClose,
  onRegionDraftCommit,
  onRegionResize,
}: Props) {
  const { rows, cols, stitchGauge, rowGauge } = config;
  const { units } = useUnits();

  const stitchW = 10 / stitchGauge;
  const stitchH = 10 / rowGauge;
  const cellAspect = stitchW / stitchH;

  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const PADDING = 32;
  const availW = Math.max(0, size.w - PADDING * 2);
  const availH = Math.max(0, size.h - PADDING * 2);
  const cellWFromWidth = availW / cols;
  const cellWFromHeight = (availH / rows) * cellAspect;
  const fitCellW = Math.max(2, Math.min(cellWFromWidth, cellWFromHeight));

  // Zoom: 1 = fit-to-container. >1 zooms in (scrollable), <1 zooms out.
  const [zoom, setZoom] = useState(1);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const isMobileView = useIsMobile();
  const [joystickEnabled, setJoystickEnabled] = useState(false);
  const previouslyClippedRef = useRef<boolean | null>(null);
  const pinchRef = useRef<{
    startDistance: number;
    startZoom: number;
    anchorX: number;
    anchorY: number;
  } | null>(null);
  const activeTouchesRef = useRef(new Map<number, { x: number; y: number }>());
  const suppressTouchesRef = useRef(false);
  const pinchFrameRef = useRef<number | null>(null);
  const pinchScrollRef = useRef({ left: 0, top: 0 });
  const pendingTouchStartRef = useRef<{
    r: number;
    c: number;
    x: number;
    y: number;
    timer: number;
  } | null>(null);
  const cellW = Math.max(1, fitCellW * zoom);
  const cellH = cellW / cellAspect;
  const gridW = cellW * cols;
  const gridH = cellH * rows;

  const scrollRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el || !isMobileView) return;
    const checkFit = () => {
      if (!el.clientWidth || !el.clientHeight) return;
      const clipped = isPatternClipped(gridW, gridH, el.clientWidth, el.clientHeight);
      const previous = previouslyClippedRef.current;
      previouslyClippedRef.current = clipped;
      setJoystickEnabled((enabled) => nextJoystickVisibility(enabled, previous, clipped));
    };
    checkFit();
    const observer = new ResizeObserver(checkFit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [gridW, gridH, isMobileView]);

  // Pan mode (hold Space).
  const [spaceDown, setSpaceDown] = useState(false);
  const [ctrlDown, setCtrlDown] = useState(false);
  const [shiftDown, setShiftDown] = useState(false);
  const [altDown, setAltDown] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [hasZoomed, setHasZoomed] = useState(false);
  const [hoverCell, setHoverCell] = useState<{ r: number; c: number } | null>(null);

  useEffect(() => {
    const isEditable = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      return (
        !!el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.isContentEditable)
      );
    };
    const down = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      if (isEditable(e.target)) return;
      // Always prevent default — including key repeats — so the page/scroll
      // container does not auto-scroll downward while Space is held.
      e.preventDefault();
      if (e.repeat) return;
      setSpaceDown(true);
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        setSpaceDown(false);
        setIsPanning(false);
        panStartRef.current = null;
      }
      if (!e.ctrlKey && !e.metaKey) setCtrlDown(false);
      if (!e.shiftKey) setShiftDown(false);
      if (!e.altKey) setAltDown(false);
    };
    const trackCtrl = (e: KeyboardEvent) => {
      setCtrlDown(e.ctrlKey || e.metaKey);
      setShiftDown(e.shiftKey);
      setAltDown(e.altKey);
    };
    const blur = () => {
      setSpaceDown(false);
      setCtrlDown(false);
      setShiftDown(false);
      setAltDown(false);
      setIsPanning(false);
      panStartRef.current = null;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keydown", trackCtrl);
    window.addEventListener("keyup", up);
    window.addEventListener("keyup", trackCtrl);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keydown", trackCtrl);
      window.removeEventListener("keyup", up);
      window.removeEventListener("keyup", trackCtrl);
      window.removeEventListener("blur", blur);
    };
  }, []);

  const zoomIn = () => {
    setHasZoomed(true);
    setZoom((z) => clampZoom(z * ZOOM_STEP));
  };
  const zoomOut = () => {
    setHasZoomed(true);
    setZoom((z) => clampZoom(z / ZOOM_STEP));
  };
  const zoomReset = () => setZoom(1);

  // Ctrl/Cmd + wheel to zoom around the cursor.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      setHasZoomed(true);
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left + el.scrollLeft;
      const py = e.clientY - rect.top + el.scrollTop;
      setZoom((prev) => {
        const next = clampZoom(prev * (e.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP));
        if (next === prev) return prev;
        const ratio = next / prev;
        requestAnimationFrame(() => {
          el.scrollLeft = px * ratio - (e.clientX - rect.left);
          el.scrollTop = py * ratio - (e.clientY - rect.top);
        });
        return next;
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Keyboard shortcuts: Ctrl/Cmd + / - / 0
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const target = e.target as HTMLElement | null;
      const editable =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (editable) return;
      if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        zoomIn();
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        zoomOut();
      } else if (e.key === "0") {
        e.preventDefault();
        zoomReset();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Drag-paint state.
  const isPaintingRef = useRef(false);
  const [isPainting, setIsPainting] = useState(false);
  const lastCellRef = useRef<StrokeCell | null>(null);

  // Selection drag state.
  const isSelectingRef = useRef(false);
  const selectAnchorRef = useRef<{ r: number; c: number } | null>(null);

  // Selection-move drag state.
  const isMovingRef = useRef(false);
  const moveAnchorRef = useRef<{ r: number; c: number } | null>(null);
  const [moveOffset, setMoveOffset] = useState<{ dr: number; dc: number } | null>(null);

  // Region-tool drag state: drag-to-define an anchor/repeat/growth rectangle,
  // fully independent from the pixel selection.
  const isRegionDraftingRef = useRef(false);
  const regionDraftAnchorRef = useRef<{ r: number; c: number } | null>(null);
  const [regionDraft, setRegionDraft] = useState<{
    r0: number; c0: number; r1: number; c1: number;
  } | null>(null);

  // Selection-resize drag state. `handle` derives from the dragged handle;
  // hold Alt on a corner to lock aspect ratio. Hold Ctrl to treat the
  // selection as a repeatable pattern (tile/crop) instead of scaling.
  type SelResizeHandle = "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se";
  const selResizeRef = useRef<{
    handle: SelResizeHandle;
    startX: number;
    startY: number;
    orig: Selection; // normalized
    adjustOnly: boolean; // true = adjust bounds only; false = scale/tile cells
  } | null>(null);
  const [selResizePreview, setSelResizePreview] = useState<{
    sel: Selection; // normalized, clipped to grid
    tile: boolean; // true = repeat-pattern preview, false = scale preview
  } | null>(null);

  // Track the last hovered cell so we don't fire duplicate enter events
  // (the canvas-based interaction layer derives cell from pointer position).
  const lastHoverRef = useRef<string | null>(null);

  // rAF coalescing for pointer move during drag/select/paint.
  const pendingMoveRef = useRef<{ r: number; c: number } | null>(null);
  const rafIdRef = useRef<number | null>(null);

  // Ruler tool: ephemeral measurement between two cells.
  const [ruler, setRuler] = useState<{ start: { r: number; c: number }; end: { r: number; c: number } } | null>(null);
  const isRulingRef = useRef(false);

  // Reset ruler when switching away from the ruler tool.
  useEffect(() => {
    if (tool !== "ruler") {
      setRuler(null);
      isRulingRef.current = false;
    }
  }, [tool]);

  // Guideline tool: in-progress draft + flag.
  const [guideDraft, setGuideDraft] = useState<{
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  } | null>(null);
  const isDrawingGuideRef = useRef(false);

  // In-progress edit of an existing guideline (move whole or move endpoint).
  // Render uses the live override; history is only committed on pointer-up.
  const editGuideRef = useRef<
    | {
        id: string;
        mode: "whole" | "p0" | "p1";
        startX: number;
        startY: number;
        original: Guideline;
      }
    | null
  >(null);
  const [liveEdit, setLiveEdit] = useState<Guideline | null>(null);

  // Convert pointer event → fractional cell coords (intersection space).
  const fractionalCellFromEvent = useCallback(
    (e: { clientX: number; clientY: number; currentTarget: EventTarget & Element }) => {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = (e.clientX - rect.left) / cellW;
      const y = (e.clientY - rect.top) / cellH;
      return { x, y };
    },
    [cellW, cellH],
  );

  useEffect(() => {
    const stop = () => {
      isPaintingRef.current = false;
      setIsPainting(false);
      lastCellRef.current = null;
      isSelectingRef.current = false;
      selectAnchorRef.current = null;
      isMovingRef.current = false;
      moveAnchorRef.current = null;
      setMoveOffset(null);
      lastHoverRef.current = null;
      pendingMoveRef.current = null;
      if (isRulingRef.current) {
        isRulingRef.current = false;
        setRuler(null);
      }
      if (isDrawingGuideRef.current) {
        isDrawingGuideRef.current = false;
        setGuideDraft(null);
      }
      if (editGuideRef.current) {
        editGuideRef.current = null;
        setLiveEdit(null);
      }
      if (selResizeRef.current) {
        selResizeRef.current = null;
        setSelResizePreview(null);
      }
      if (isRegionDraftingRef.current) {
        isRegionDraftingRef.current = false;
        regionDraftAnchorRef.current = null;
        setRegionDraft(null);
      }
      // regionResizeRef cleanup handled by pointer-up on each handle —
      // we intentionally don't null it here to avoid swallowing the commit.
      if (rafIdRef.current != null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  const overSelected =
    tool === "select" && selection && hoverCell
      ? isCellSelected(selection, hoverCell.r, hoverCell.c)
      : false;
  const cursorClass = pasteMode
    ? "cursor-copy"
    : gradingMode && !isRegionTool(tool) && tool !== "ruler"
      ? "cursor-default"
      : isRegionTool(tool)
        ? "cursor-crosshair"
        : tool === "eraser"
          ? "cursor-cell"
          : tool === "ruler"
            ? "cursor-crosshair"
            : isGuidelineTool(tool)
              ? "cursor-crosshair"
              : tool === "select"
                ? isMovingRef.current
                  ? "cursor-grabbing"
                  : overSelected
                    ? "cursor-move"
                    : "cursor-crosshair"
                : "cursor-crosshair";

  const paintFromEvent = useCallback(
    (r: number, c: number, isDrag: boolean) => {
      if (tool === "fill") {
        if (!isDrag) onCellInteract(r, c, false);
        return;
      }
      const cell = { r, c };
      const cells = strokeCells(isDrag ? lastCellRef.current : null, cell);
      lastCellRef.current = cell;
      if (cells.length) onStrokeInteract(cells, isDrag);
    },
    [onCellInteract, onStrokeInteract, tool],
  );

  const norm = selection ? normalizeSelection(selection) : null;

  // Compute clipped paste preview rectangle (bounded to grid).
  const pasteRect =
    pasteMode && pasteHover && pasteStampSize
      ? (() => {
          const r0 = Math.max(0, pasteHover.row);
          const c0 = Math.max(0, pasteHover.col);
          const r1 = Math.min(rows - 1, pasteHover.row + pasteStampSize.rows - 1);
          const c1 = Math.min(cols - 1, pasteHover.col + pasteStampSize.cols - 1);
          if (r1 < r0 || c1 < c0) return null;
          return { r0, c0, r1, c1 };
        })()
      : null;

  // ---- Canvas-based grid rendering ----
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const symbolCanvasRef = useRef<HTMLCanvasElement>(null);
  const gridCanvasRef = useRef<HTMLCanvasElement>(null);
  const prevGridLinesRef = useRef<{
    gridW: number; gridH: number; rows: number; cols: number;
    cellW: number; cellH: number; dpr: number;
  } | null>(null);
  const prevSymbolRenderRef = useRef<{
    grid: Props["grid"]; symbols: Props["symbols"];
    gridW: number; gridH: number; cellW: number; cellH: number;
    rows: number; cols: number; emptyFill: string; dpr: number;
  } | null>(null);
  const pastePreviewSymbolCanvasRef = useRef<HTMLCanvasElement>(null);
  const prevGridRef = useRef<(string | null)[][] | null>(null);
  const prevCanvasAppearanceRef = useRef<{
    gridW: number; gridH: number; rows: number; cols: number;
    emptyFill: string; outsideMask: Props["outsideMask"];
  } | null>(null);
  const dprRef = useRef<number>(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);

  // Empty cells render with the user-chosen background color.
  const emptyFill = config.backgroundColor || "#ffffff";

  // Full redraw — used on size/zoom/grid-shape changes.
  const drawAll = useCallback(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = dprRef.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = emptyFill;
    ctx.fillRect(0, 0, gridW, gridH);
    for (let r = 0; r < rows; r++) {
      const row = grid[r];
      if (!row) continue;
      for (let c = 0; c < cols; c++) {
        const v = row[c];
        if (!v) continue;
        const b = canvasPixelBounds(c * cellW, r * cellH, cellW, cellH, dpr);
        if (isNoStitch(v)) { drawNoStitchCell(ctx, b.x, b.y, b.width, b.height); continue; }
        ctx.fillStyle = v;
        ctx.fillRect(b.x, b.y, b.width, b.height);
      }
    }
    if (outsideMask) {
      // Locked cells outside the garment shape: muted fill + diagonal hatch.
      const styles = getComputedStyle(document.documentElement);
      const muted = styles.getPropertyValue("--muted").trim() || "#e8e2da";
      const hatch = styles.getPropertyValue("--border").trim() || "#cfc6bb";
      for (let r = 0; r < rows; r++) {
        const m = outsideMask[r];
        if (!m) continue;
        for (let c = 0; c < cols; c++) {
          if (!m[c]) continue;
          const x = c * cellW, y = r * cellH;
          ctx.fillStyle = muted;
          ctx.fillRect(x, y, cellW, cellH);
          if (cellW >= 5) {
            ctx.strokeStyle = hatch;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, y + cellH);
            ctx.lineTo(x + cellW, y);
            ctx.stroke();
          }
        }
      }
    }
    prevGridRef.current = grid;
  }, [grid, rows, cols, cellW, cellH, gridW, gridH, emptyFill, outsideMask]);

  // Resize only for geometry changes; ordinary strokes retain the backing buffer.
  // Draw before browser paint so touch input does not wait for a passive effect.
  useLayoutEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(gridW * dpr));
    const height = Math.max(1, Math.round(gridH * dpr));
    const resized = cv.width !== width || cv.height !== height || dprRef.current !== dpr;
    dprRef.current = dpr;
    if (cv.width !== width) cv.width = width;
    if (cv.height !== height) cv.height = height;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const prev = prevGridRef.current;
    const appearance = prevCanvasAppearanceRef.current;
    prevCanvasAppearanceRef.current = { gridW, gridH, rows, cols, emptyFill, outsideMask };
    // Geometry, appearance or locked-mask changes need a full redraw.
    if (
      resized ||
      !appearance ||
      appearance.gridW !== gridW || appearance.gridH !== gridH ||
      appearance.rows !== rows || appearance.cols !== cols ||
      appearance.emptyFill !== emptyFill || appearance.outsideMask !== outsideMask ||
      outsideMask ||
      !prev ||
      prev.length !== grid.length ||
      (prev[0]?.length ?? 0) !== (grid[0]?.length ?? 0)
    ) {
      drawAll();
      return;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let r = 0; r < rows; r++) {
      const row = grid[r];
      const pRow = prev[r];
      if (!row || !pRow || row === pRow) continue;
      for (let c = 0; c < cols; c++) {
        if (row[c] === pRow[c]) continue;
        const v = row[c];
        const b = canvasPixelBounds(c * cellW, r * cellH, cellW, cellH, dpr);
        if (isNoStitch(v)) drawNoStitchCell(ctx, b.x, b.y, b.width, b.height);
        else {
          ctx.fillStyle = v ?? emptyFill;
          ctx.fillRect(b.x, b.y, b.width, b.height);
        }
      }
    }
    prevGridRef.current = grid;
  }, [grid, rows, cols, cellW, cellH, gridW, gridH, emptyFill, outsideMask, drawAll]);

  // Grid lines live on their own layer, painted once per geometry change.
  // Re-stroking a semi-transparent line on top of the one already sitting in
  // the canvas buffer is what made the grid look bolder while drawing.
  useLayoutEffect(() => {
    const cv = gridCanvasRef.current;
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(gridW * dpr));
    const height = Math.max(1, Math.round(gridH * dpr));
    const prev = prevGridLinesRef.current;
    if (
      prev &&
      prev.gridW === gridW && prev.gridH === gridH &&
      prev.rows === rows && prev.cols === cols &&
      prev.cellW === cellW && prev.cellH === cellH &&
      prev.dpr === dpr && cv.width === width && cv.height === height
    ) {
      return;
    }
    cv.width = width;
    cv.height = height;
    prevGridLinesRef.current = { gridW, gridH, rows, cols, cellW, cellH, dpr };
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, gridW, gridH);
    if (cellW < 6) return;
    ctx.strokeStyle = "oklch(0.9 0.018 70 / 0.45)";
    ctx.lineWidth = 1 / dpr;
    ctx.beginPath();
    for (let c = 0; c <= cols; c++) {
      const x = Math.round(c * cellW) + 0.5 / dpr;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, gridH);
    }
    for (let r = 0; r <= rows; r++) {
      const y = Math.round(r * cellH) + 0.5 / dpr;
      ctx.moveTo(0, y);
      ctx.lineTo(gridW, y);
    }
    ctx.stroke();
  }, [gridW, gridH, rows, cols, cellW, cellH]);

  // Keep the symbol buffer too; rebuild only rows whose symbols or ink changed.
  // Symbols are drawn centered in each cell with a contrast-aware ink color
  // derived from the cell's background color (or canvas background when null).
  useLayoutEffect(() => {
    const cv = symbolCanvasRef.current;
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(gridW * dpr));
    const height = Math.max(1, Math.round(gridH * dpr));
    const prev = prevSymbolRenderRef.current;
    const full = !prev || cv.width !== width || cv.height !== height ||
      prev.gridW !== gridW || prev.gridH !== gridH ||
      prev.cellW !== cellW || prev.cellH !== cellH ||
      prev.rows !== rows || prev.cols !== cols ||
      prev.emptyFill !== emptyFill || prev.dpr !== dpr;
    if (cv.width !== width) cv.width = width;
    if (cv.height !== height) cv.height = height;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    prevSymbolRenderRef.current = { grid, symbols, gridW, gridH, cellW, cellH, rows, cols, emptyFill, dpr };
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (full) ctx.clearRect(0, 0, gridW, gridH);
    if (cellW < 4 || cellH < 4) return; // too small to read
    const baseFontPx = Math.max(8, Math.min(cellW, cellH) * 0.7);
    const monoFamily = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let r = 0; r < rows; r++) {
      const sRow = symbols[r];
      const cRow = grid[r];
      if (!full && prev?.symbols[r] === sRow && prev?.grid[r] === cRow) continue;
      const b = canvasPixelBounds(0, r * cellH, gridW, cellH, dpr);
      if (!full) ctx.clearRect(b.x, b.y, b.width, b.height);
      if (!sRow) continue;
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.x, b.y, b.width, b.height);
      ctx.clip();
      // Find spanning runs (cables) and render them as one stretched shape.
      const runs = findSpanningRuns(sRow, isSpanningDraw);
      const spanned = new Set<number>();
      for (const run of runs) {
        // Pick ink against the darkest bg in the run for legibility.
        let darkestBg: string | null = null;
        let darkestLum = Infinity;
        for (let c = run.c0; c <= run.c1; c++) {
          const bg = cRow?.[c] ?? emptyFill;
          const m = /^#([0-9a-f]{6})$/i.exec(bg ?? "");
          let lum = 255;
          if (m) {
            const v = parseInt(m[1], 16);
            lum = 0.2126 * ((v >> 16) & 255) + 0.7152 * ((v >> 8) & 255) + 0.0722 * (v & 255);
          }
          if (lum < darkestLum) { darkestLum = lum; darkestBg = bg; }
          spanned.add(c);
        }
        const ink = readableInk(darkestBg);
        const x0 = run.c0 * cellW;
        const y0 = r * cellH;
        const widthPx = (run.c1 - run.c0 + 1) * cellW;
        drawSpanningSymbol(ctx, run.id, x0, y0, widthPx, cellH, run.c1 - run.c0 + 1, ink);
      }
      for (let c = 0; c < cols; c++) {
        if (spanned.has(c)) continue;
        const id = sRow[c];
        if (!id) continue;
        const sym = getSymbol(id);
        if (!sym || (!sym.glyph && !sym.draw)) continue;
        const bg = cRow?.[c] ?? emptyFill;
        const ink = readableInk(bg);
        ctx.fillStyle = ink;
        const cx = c * cellW + cellW / 2;
        const cy = r * cellH + cellH / 2;
        if (sym.draw) {
          drawSymbolById(ctx, sym.draw, cx, cy, Math.min(cellW, cellH) * 0.78, ink);
          continue;
        }
        // Custom text symbols can be 1-3 chars: render bold mono and shrink
        // font size to fit the cell width with a small horizontal margin.
        if (sym.glyph.length > 1) {
          let fontPx = baseFontPx;
          ctx.font = `700 ${fontPx}px ${monoFamily}`;
          const maxW = cellW * 0.85;
          let w = ctx.measureText(sym.glyph).width;
          if (w > maxW) {
            fontPx = Math.max(6, Math.floor(fontPx * (maxW / w)));
            ctx.font = `700 ${fontPx}px ${monoFamily}`;
          }
        } else {
          ctx.font = `${baseFontPx}px ${monoFamily}`;
        }
        ctx.fillText(sym.glyph, cx, cy + 1);
      }
      ctx.restore();
    }
  }, [symbols, grid, rows, cols, cellW, cellH, gridW, gridH, emptyFill]);

  // Draw paste-preview symbols using the same vector renderer as the main
  // canvas, so cables/decreases/etc. match what will actually be pasted.
  useLayoutEffect(() => {
    const cv = pastePreviewSymbolCanvasRef.current;
    if (!cv) return;
    if (!pasteRect || !pasteHover || !pasteSymbolPreview) {
      const ctx = cv.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, cv.width, cv.height);
      return;
    }
    const pw = (pasteRect.c1 - pasteRect.c0 + 1) * cellW;
    const ph = (pasteRect.r1 - pasteRect.r0 + 1) * cellH;
    const dpr = window.devicePixelRatio || 1;
    cv.width = Math.max(1, Math.round(pw * dpr));
    cv.height = Math.max(1, Math.round(ph * dpr));
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, pw, ph);
    if (cellW < 4 || cellH < 4) return;
    const baseFontPx = Math.max(8, Math.min(cellW, cellH) * 0.7);
    const monoFamily = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const stampH = pasteSymbolPreview.length;
    const stampW = stampH > 0 ? pasteSymbolPreview[0].length : 0;
    const rowsCount = pasteRect.r1 - pasteRect.r0 + 1;
    const colsCount = pasteRect.c1 - pasteRect.c0 + 1;
    for (let dr = 0; dr < rowsCount; dr++) {
      const sr = pasteRect.r0 - pasteHover.row + dr;
      if (sr < 0 || sr >= stampH) continue;
      const sRow = pasteSymbolPreview[sr];
      if (!sRow) continue;
      const runs = findSpanningRuns(sRow, isSpanningDraw);
      const spanned = new Set<number>();
      for (const run of runs) {
        for (let sc = run.c0; sc <= run.c1; sc++) spanned.add(sc);
        const dc0 = run.c0 - (pasteRect.c0 - pasteHover.col);
        const dc1 = run.c1 - (pasteRect.c0 - pasteHover.col);
        if (dc1 < 0 || dc0 >= colsCount) continue;
        const visDc0 = Math.max(0, dc0);
        const visDc1 = Math.min(colsCount - 1, dc1);
        const x0 = visDc0 * cellW;
        const y0 = dr * cellH;
        const widthPx = (visDc1 - visDc0 + 1) * cellW;
        // Use bg-aware ink: look at the first cell color in run
        const bgRow = pastePreview?.[sr];
        const bg = bgRow?.[run.c0] ?? emptyFill;
        const ink = readableInk(bg);
        drawSpanningSymbol(ctx, run.id, x0, y0, widthPx, cellH, visDc1 - visDc0 + 1, ink);
      }
      for (let dc = 0; dc < colsCount; dc++) {
        const sc = pasteRect.c0 - pasteHover.col + dc;
        if (sc < 0 || sc >= stampW) continue;
        if (spanned.has(sc)) continue;
        const id = sRow[sc];
        if (!id) continue;
        const sym = getSymbol(id);
        if (!sym || (!sym.glyph && !sym.draw)) continue;
        const bg = pastePreview?.[sr]?.[sc] ?? emptyFill;
        const ink = readableInk(bg);
        ctx.fillStyle = ink;
        const cx = dc * cellW + cellW / 2;
        const cy = dr * cellH + cellH / 2;
        if (sym.draw) {
          drawSymbolById(ctx, sym.draw, cx, cy, Math.min(cellW, cellH) * 0.78, ink);
          continue;
        }
        if (sym.glyph.length > 1) {
          let fontPx = baseFontPx;
          ctx.font = `700 ${fontPx}px ${monoFamily}`;
          const maxW = cellW * 0.85;
          const w = ctx.measureText(sym.glyph).width;
          if (w > maxW) {
            fontPx = Math.max(6, Math.floor(fontPx * (maxW / w)));
            ctx.font = `700 ${fontPx}px ${monoFamily}`;
          }
        } else {
          ctx.font = `${baseFontPx}px ${monoFamily}`;
        }
        ctx.fillText(sym.glyph, cx, cy + 1);
      }
    }
  }, [pasteRect, pasteHover, pasteSymbolPreview, pastePreview, cellW, cellH, emptyFill]);

  // Convert a pointer event on the interaction layer into a (row, col) pair.
  const cellFromEvent = useCallback(
    (e: { clientX: number; clientY: number; currentTarget: EventTarget & Element }) => {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const c = Math.floor(x / cellW);
      const r = Math.floor(y / cellH);
      if (r < 0 || r >= rows || c < 0 || c >= cols) return null;
      return { r, c };
    },
    [cellW, cellH, rows, cols],
  );

  // Preserve coalesced samples and commit before pointer-up closes history.
  // Brush strokes must not use the latest-position-only animation-frame queue.
  const paintPointerSamples = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const native = e.nativeEvent;
    const samples = native.getCoalescedEvents?.() ?? [];
    const cells: StrokeCell[] = [];
    for (const sample of [...samples, native]) {
      const r = Math.floor((sample.clientY - rect.top) / cellH);
      const c = Math.floor((sample.clientX - rect.left) / cellW);
      if (r < 0 || r >= rows || c < 0 || c >= cols) {
        lastCellRef.current = null;
        continue;
      }
      const cell = { r, c };
      cells.push(...strokeCells(lastCellRef.current, cell));
      lastCellRef.current = cell;
    }
    if (cells.length) onStrokeInteract(cells, true);
  };

  // Flush a pending pointer-move to the appropriate handler.
  const flushPendingMove = useCallback(() => {
    rafIdRef.current = null;
    const m = pendingMoveRef.current;
    if (!m) return;
    pendingMoveRef.current = null;
    const key = `${m.r}:${m.c}`;
    if (
      lastHoverRef.current === key &&
      !isPaintingRef.current &&
      !isSelectingRef.current &&
      !isRulingRef.current &&
      !isRegionDraftingRef.current
    ) {
      return;
    }
    lastHoverRef.current = key;
    if (isRegionDraftingRef.current && regionDraftAnchorRef.current) {
      const a = regionDraftAnchorRef.current;
      setRegionDraft({ r0: a.r, c0: a.c, r1: m.r, c1: m.c });
      return;
    }
    if (pasteMode) {
      onPasteHover(m.r, m.c);
      return;
    }
    if (tool === "ruler") {
      if (!isRulingRef.current) return;
      setRuler((prev) => (prev ? { start: prev.start, end: { r: m.r, c: m.c } } : prev));
      return;
    }
    if (tool === "select") {
      if (isMovingRef.current && moveAnchorRef.current) {
        const a = moveAnchorRef.current;
        setMoveOffset({ dr: m.r - a.r, dc: m.c - a.c });
        return;
      }
      if (!isSelectingRef.current || !selectAnchorRef.current) return;
      const a = selectAnchorRef.current;
      onSelectionChange({ r0: a.r, c0: a.c, r1: m.r, c1: m.c });
      return;
    }
    if (!isPaintingRef.current) return;
    if (tool === "fill") return;
    paintFromEvent(m.r, m.c, true);
  }, [pasteMode, tool, onPasteHover, onSelectionChange, paintFromEvent]);

  const queueMove = useCallback(
    (r: number, c: number) => {
      pendingMoveRef.current = { r, c };
      if (rafIdRef.current == null) {
        rafIdRef.current = requestAnimationFrame(flushPendingMove);
      }
    },
    [flushPendingMove],
  );

  useEffect(() => {
    return () => {
      if (rafIdRef.current != null) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  // ---- Edge-drag resize: expand/shrink rows & cols by dragging any edge/corner ----
  const MIN_DIM = 4;
  const MAX_DIM = 400;
  type ResizeMode = "left" | "right" | "top" | "bottom" | "tl" | "tr" | "bl" | "br";
  const resizeRef = useRef<{
    mode: ResizeMode;
    startX: number;
    startY: number;
    startCols: number;
    startRows: number;
  } | null>(null);
  // Preview includes offset so the outline visually anchors to the dragged edge.
  const [resizePreview, setResizePreview] = useState<{
    rows: number;
    cols: number;
    dRow: number; // positive when grown/shrunk from top (existing cells shift down)
    dCol: number; // positive when grown/shrunk from left (existing cells shift right)
    anchorRight: boolean; // true when left edge is being dragged
    anchorBottom: boolean; // true when top edge is being dragged
  } | null>(null);

  const beginResize = useCallback(
    (mode: ResizeMode) => (e: React.PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();
      resizeRef.current = {
        mode,
        startX: e.clientX,
        startY: e.clientY,
        startCols: cols,
        startRows: rows,
      };
      const anchorRight = mode === "left" || mode === "tl" || mode === "bl";
      const anchorBottom = mode === "top" || mode === "tl" || mode === "tr";
      setResizePreview({ rows, cols, dRow: 0, dCol: 0, anchorRight, anchorBottom });
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    },
    [cols, rows],
  );

  const onResizeMove = useCallback(
    (e: React.PointerEvent) => {
      const r = resizeRef.current;
      if (!r) return;
      const dx = e.clientX - r.startX;
      const dy = e.clientY - r.startY;
      const stepsX = Math.round(dx / cellW);
      const stepsY = Math.round(dy / cellH);
      let nextCols = r.startCols;
      let nextRows = r.startRows;
      let dCol = 0;
      let dRow = 0;
      const fromLeft = r.mode === "left" || r.mode === "tl" || r.mode === "bl";
      const fromRight = r.mode === "right" || r.mode === "tr" || r.mode === "br";
      const fromTop = r.mode === "top" || r.mode === "tl" || r.mode === "tr";
      const fromBottom = r.mode === "bottom" || r.mode === "bl" || r.mode === "br";
      if (fromRight) {
        nextCols = Math.max(MIN_DIM, Math.min(MAX_DIM, r.startCols + stepsX));
      } else if (fromLeft) {
        // Dragging left edge right (positive dx) shrinks from the left;
        // dragging it left (negative dx) grows from the left.
        nextCols = Math.max(MIN_DIM, Math.min(MAX_DIM, r.startCols - stepsX));
        // Existing cells shift right by (nextCols - r.startCols).
        dCol = nextCols - r.startCols;
      }
      if (fromBottom) {
        nextRows = Math.max(MIN_DIM, Math.min(MAX_DIM, r.startRows + stepsY));
      } else if (fromTop) {
        nextRows = Math.max(MIN_DIM, Math.min(MAX_DIM, r.startRows - stepsY));
        dRow = nextRows - r.startRows;
      }
      setResizePreview((prev) => ({
        rows: nextRows,
        cols: nextCols,
        dRow,
        dCol,
        anchorRight: prev?.anchorRight ?? false,
        anchorBottom: prev?.anchorBottom ?? false,
      }));
    },
    [cellW, cellH],
  );

  const endResize = useCallback(
    (e: React.PointerEvent) => {
      const r = resizeRef.current;
      const preview = resizePreview;
      resizeRef.current = null;
      (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
      setResizePreview(null);
      if (!r || !preview) return;
      if (
        preview.rows === r.startRows &&
        preview.cols === r.startCols &&
        preview.dRow === 0 &&
        preview.dCol === 0
      )
        return;
      onResize(preview.rows, preview.cols, preview.dRow, preview.dCol);
    },
    [resizePreview, onResize],
  );

  // ---- Selection-resize handlers (8 handles on the selection rectangle) ----
  const beginSelResize = useCallback(
    (handle: SelResizeHandle) => (e: React.PointerEvent) => {
      if (!selection) return;
      e.preventDefault();
      e.stopPropagation();
      const orig = normalizeSelection(selection);
      // Always snapshot at drag start — modifier keys can be toggled during
      // the drag, so we may end up in adjust-bounds mode even if we started
      // in scale/tile mode. The cell-scaling path also records history via
      // onResizeSelection, but a duplicate snapshot here is harmless.
      onBeginSelectionStep();
      selResizeRef.current = {
        handle,
        startX: e.clientX,
        startY: e.clientY,
        orig,
        adjustOnly: e.shiftKey === e.ctrlKey,
      };
      setSelResizePreview({ sel: orig, tile: false });
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    },
    [selection, onBeginSelectionStep],
  );

  const onSelResizeMove = useCallback(
    (e: React.PointerEvent) => {
      const r = selResizeRef.current;
      if (!r) return;
      const dx = e.clientX - r.startX;
      const dy = e.clientY - r.startY;
      const stepsX = Math.round(dx / cellW);
      const stepsY = Math.round(dy / cellH);
      const o = r.orig;
      const oW = o.c1 - o.c0 + 1;
      const oH = o.r1 - o.r0 + 1;

      const movesLeft = r.handle === "w" || r.handle === "nw" || r.handle === "sw";
      const movesRight = r.handle === "e" || r.handle === "ne" || r.handle === "se";
      const movesTop = r.handle === "n" || r.handle === "nw" || r.handle === "ne";
      const movesBottom = r.handle === "s" || r.handle === "sw" || r.handle === "se";

      let r0 = o.r0;
      let r1 = o.r1;
      let c0 = o.c0;
      let c1 = o.c1;
      if (movesLeft) c0 = Math.min(o.c1, o.c0 + stepsX);
      if (movesRight) c1 = Math.max(o.c0, o.c1 + stepsX);
      if (movesTop) r0 = Math.min(o.r1, o.r0 + stepsY);
      if (movesBottom) r1 = Math.max(o.r0, o.r1 + stepsY);

      // Alt on a corner locks aspect ratio (uses width-driven sizing).
      const corner =
        r.handle === "nw" || r.handle === "ne" || r.handle === "sw" || r.handle === "se";
      if (e.altKey && corner) {
        const newW = c1 - c0 + 1;
        const aspect = oH / oW;
        const newH = Math.max(1, Math.round(newW * aspect));
        if (movesTop) r0 = r1 - newH + 1;
        else r1 = r0 + newH - 1;
      }

      // Clip to grid bounds.
      r0 = Math.max(0, Math.min(rows - 1, r0));
      r1 = Math.max(0, Math.min(rows - 1, r1));
      c0 = Math.max(0, Math.min(cols - 1, c0));
      c1 = Math.max(0, Math.min(cols - 1, c1));

      // Re-evaluate modifiers live: Shift+Ctrl (or neither) → adjust bounds,
      // Shift only → scale, Ctrl only → tile.
      const adjustOnly = e.shiftKey === (e.ctrlKey || e.metaKey);
      r.adjustOnly = adjustOnly;
      const tile = !adjustOnly && (e.ctrlKey || e.metaKey);
      setSelResizePreview({ sel: { r0, c0, r1, c1 }, tile });
    },
    [cellW, cellH, rows, cols],
  );

  const endSelResize = useCallback(
    (e: React.PointerEvent) => {
      const r = selResizeRef.current;
      const preview = selResizePreview;
      selResizeRef.current = null;
      (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
      setSelResizePreview(null);
      if (!r || !preview) return;
      const o = r.orig;
      const n = preview.sel;
      if (n.r0 === o.r0 && n.r1 === o.r1 && n.c0 === o.c0 && n.c1 === o.c1) return;
      if (r.adjustOnly) {
        onSelectionChange(n);
      } else {
        onResizeSelection(n, preview.tile ? "tile" : "scale");
      }
    },
    [selResizePreview, onSelectionChange, onResizeSelection],
  );

  // ---- Region-resize handlers (8 handles per grading region) ----
  type RegionHandle = "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se";
  const regionResizeRef = useRef<{
    id: string;
    handle: RegionHandle;
    startX: number;
    startY: number;
    orig: { x: number; y: number; width: number; height: number };
  } | null>(null);
  const [regionResizePreview, setRegionResizePreview] = useState<{
    id: string;
    rect: { x: number; y: number; width: number; height: number };
  } | null>(null);

  const clearPendingTouchStart = useCallback(() => {
    const pending = pendingTouchStartRef.current;
    if (!pending) return;
    window.clearTimeout(pending.timer);
    pendingTouchStartRef.current = null;
  }, []);

  // Cancel any in-flight canvas interaction without committing it. Used when
  // a second finger arrives and the gesture becomes a pinch zoom.
  const cancelActiveInteraction = useCallback(() => {
    clearPendingTouchStart();
    isPaintingRef.current = false;
    setIsPainting(false);
    lastCellRef.current = null;
    isSelectingRef.current = false;
    selectAnchorRef.current = null;
    isMovingRef.current = false;
    moveAnchorRef.current = null;
    setMoveOffset(null);
    selResizeRef.current = null;
    setSelResizePreview(null);
    isRegionDraftingRef.current = false;
    regionDraftAnchorRef.current = null;
    setRegionDraft(null);
    regionResizeRef.current = null;
    setRegionResizePreview(null);
    resizeRef.current = null;
    setResizePreview(null);
    isRulingRef.current = false;
    setRuler(null);
    isDrawingGuideRef.current = false;
    setGuideDraft(null);
    editGuideRef.current = null;
    setLiveEdit(null);
    isPanning && setIsPanning(false);
    panStartRef.current = null;
    lastHoverRef.current = null;
    pendingMoveRef.current = null;
    setHoverCell(null);
    if (rafIdRef.current != null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, [clearPendingTouchStart, isPanning]);

  // Two-finger pinch zoom. The content point under the midpoint of the two
  // fingers stays fixed while the zoom changes; moving both fingers pans.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const applyPinchScroll = () => {
      pinchFrameRef.current = null;
      el.scrollLeft = pinchScrollRef.current.left;
      el.scrollTop = pinchScrollRef.current.top;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      // A primary touch means no other finger is on the screen: drop any
      // fingers whose lift we never saw so a stale pinch can't lock zoom.
      if (e.isPrimary) {
        activeTouchesRef.current.clear();
        suppressTouchesRef.current = false;
        pinchRef.current = null;
      }
      activeTouchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (suppressTouchesRef.current) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (activeTouchesRef.current.size < 2) return;

      // Second finger: this is a pinch, not a paint/select drag.
      e.preventDefault();
      e.stopPropagation();
      suppressTouchesRef.current = true;
      cancelActiveInteraction();

      const points = [...activeTouchesRef.current.values()].slice(0, 2);
      const rect = el.getBoundingClientRect();
      const centerX = (points[0].x + points[1].x) / 2;
      const centerY = (points[0].y + points[1].y) / 2;
      pinchRef.current = {
        startDistance: Math.max(1, Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y)),
        startZoom: zoomRef.current,
        anchorX: centerX - rect.left + el.scrollLeft,
        anchorY: centerY - rect.top + el.scrollTop,
      };
      setHasZoomed(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      const point = activeTouchesRef.current.get(e.pointerId);
      if (!point) return;
      point.x = e.clientX;
      point.y = e.clientY;
      if (!suppressTouchesRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      const pinch = pinchRef.current;
      if (!pinch || activeTouchesRef.current.size < 2) return;

      const points = [...activeTouchesRef.current.values()].slice(0, 2);
      const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      const next = clampZoom(pinch.startZoom * (distance / pinch.startDistance));
      const rect = el.getBoundingClientRect();
      const centerX = (points[0].x + points[1].x) / 2;
      const centerY = (points[0].y + points[1].y) / 2;
      const ratio = next / pinch.startZoom;
      pinchScrollRef.current = {
        left: pinch.anchorX * ratio - (centerX - rect.left),
        top: pinch.anchorY * ratio - (centerY - rect.top),
      };
      zoomRef.current = next;
      setZoom((prev) => (prev === next ? prev : next));
      if (pinchFrameRef.current == null) {
        pinchFrameRef.current = requestAnimationFrame(applyPinchScroll);
      }
    };

    const onPointerEnd = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      activeTouchesRef.current.delete(e.pointerId);
      if (!suppressTouchesRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      if (activeTouchesRef.current.size < 2) pinchRef.current = null;
      if (activeTouchesRef.current.size === 0) {
        suppressTouchesRef.current = false;
      }
    };

    el.addEventListener("pointerdown", onPointerDown, { capture: true, passive: false });
    el.addEventListener("pointermove", onPointerMove, { capture: true, passive: false });
    el.addEventListener("pointerup", onPointerEnd, { capture: true, passive: false });
    el.addEventListener("pointercancel", onPointerEnd, { capture: true, passive: false });
    // Fingers lifted outside the canvas (or after the touched cell re-rendered)
    // must still be forgotten.
    const onWindowEnd = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      activeTouchesRef.current.delete(e.pointerId);
      if (activeTouchesRef.current.size < 2) pinchRef.current = null;
      if (activeTouchesRef.current.size === 0) suppressTouchesRef.current = false;
    };
    window.addEventListener("pointerup", onWindowEnd, true);
    window.addEventListener("pointercancel", onWindowEnd, true);
    return () => {
      window.removeEventListener("pointerup", onWindowEnd, true);
      window.removeEventListener("pointercancel", onWindowEnd, true);
      el.removeEventListener("pointerdown", onPointerDown, { capture: true });
      el.removeEventListener("pointermove", onPointerMove, { capture: true });
      el.removeEventListener("pointerup", onPointerEnd, { capture: true });
      el.removeEventListener("pointercancel", onPointerEnd, { capture: true });
      if (pinchFrameRef.current != null) cancelAnimationFrame(pinchFrameRef.current);
      activeTouchesRef.current.clear();
      suppressTouchesRef.current = false;
      pinchRef.current = null;
    };
  }, [cancelActiveInteraction]);

  const beginRegionResize = useCallback(
    (id: string, handle: RegionHandle) => (e: React.PointerEvent) => {
      if (!gradingRegions) return;
      const rg = gradingRegions.find((r) => r.id === id);
      if (!rg) return;
      e.preventDefault();
      e.stopPropagation();
      regionResizeRef.current = {
        id,
        handle,
        startX: e.clientX,
        startY: e.clientY,
        orig: { x: rg.x, y: rg.y, width: rg.width, height: rg.height },
      };
      setRegionResizePreview({ id, rect: { x: rg.x, y: rg.y, width: rg.width, height: rg.height } });
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    },
    [gradingRegions],
  );

  const onRegionResizeMove = useCallback(
    (e: React.PointerEvent) => {
      const r = regionResizeRef.current;
      if (!r) return;
      const dx = e.clientX - r.startX;
      const dy = e.clientY - r.startY;
      const stepsX = Math.round(dx / cellW);
      const stepsY = Math.round(dy / cellH);
      const o = r.orig;
      let x0 = o.x;
      let y0 = o.y;
      let x1 = o.x + o.width;
      let y1 = o.y + o.height;
      const movesLeft = r.handle === "w" || r.handle === "nw" || r.handle === "sw";
      const movesRight = r.handle === "e" || r.handle === "ne" || r.handle === "se";
      const movesTop = r.handle === "n" || r.handle === "nw" || r.handle === "ne";
      const movesBottom = r.handle === "s" || r.handle === "sw" || r.handle === "se";
      if (movesLeft) x0 = Math.min(x1 - 1, o.x + stepsX);
      if (movesRight) x1 = Math.max(x0 + 1, o.x + o.width + stepsX);
      if (movesTop) y0 = Math.min(y1 - 1, o.y + stepsY);
      if (movesBottom) y1 = Math.max(y0 + 1, o.y + o.height + stepsY);
      x0 = Math.max(0, Math.min(cols, x0));
      x1 = Math.max(0, Math.min(cols, x1));
      y0 = Math.max(0, Math.min(rows, y0));
      y1 = Math.max(0, Math.min(rows, y1));
      setRegionResizePreview({
        id: r.id,
        rect: { x: x0, y: y0, width: Math.max(1, x1 - x0), height: Math.max(1, y1 - y0) },
      });
    },
    [cellW, cellH, rows, cols],
  );

  const endRegionResize = useCallback(
    (e: React.PointerEvent) => {
      const r = regionResizeRef.current;
      const preview = regionResizePreview;
      regionResizeRef.current = null;
      (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
      setRegionResizePreview(null);
      if (!r || !preview) return;
      const o = r.orig;
      const n = preview.rect;
      if (n.x === o.x && n.y === o.y && n.width === o.width && n.height === o.height) return;
      onRegionResize?.(r.id, n);
    },
    [regionResizePreview, onRegionResize],
  );



  const previewCols = resizePreview?.cols ?? cols;
  const previewRows = resizePreview?.rows ?? rows;
  const previewW = cellW * previewCols;
  const previewH = cellH * previewRows;
  // Pin the outline to the edge opposite the one being dragged.
  const previewLeft = resizePreview?.anchorRight ? (cols - previewCols) * cellW : 0;
  const previewTop = resizePreview?.anchorBottom ? (rows - previewRows) * cellH : 0;

  return (
    <main className="flex flex-1 items-center justify-center overflow-hidden p-6">
      <div
        ref={containerRef}
        className="relative flex h-full w-full max-w-6xl items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-card/70 p-4 shadow-[var(--shadow-cozy)] backdrop-blur-sm"
        style={{
          backgroundImage:
            "linear-gradient(oklch(0.9 0.018 70 / 0.35) 1px, transparent 1px), linear-gradient(90deg, oklch(0.9 0.018 70 / 0.35) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      >
        <div
          ref={scrollRef}
          className={`h-full w-full overflow-auto rounded-2xl ${
            isMobileView ? "no-scrollbar" : ""
          } ${isPanning ? "cursor-grabbing" : spaceDown ? "cursor-grab" : ""}`}
          style={{
            overscrollBehavior: "contain",
            display: "grid",
            placeContent: "safe center",
            // Custom two-finger pinch zoom owns touch gestures on the canvas.
            touchAction: "none",
          }}
          onPointerDownCapture={(e) => {
            if (!spaceDown) return;
            e.preventDefault();
            e.stopPropagation();
            const el = scrollRef.current;
            if (!el) return;
            setIsPanning(true);
            panStartRef.current = {
              x: e.clientX,
              y: e.clientY,
              left: el.scrollLeft,
              top: el.scrollTop,
            };
            (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          }}
          onPointerMoveCapture={(e) => {
            if (!isPanning || !panStartRef.current) return;
            const el = scrollRef.current;
            if (!el) return;
            el.scrollLeft = panStartRef.current.left - (e.clientX - panStartRef.current.x);
            el.scrollTop = panStartRef.current.top - (e.clientY - panStartRef.current.y);
          }}
          onPointerUpCapture={(e) => {
            if (!isPanning) return;
            setIsPanning(false);
            panStartRef.current = null;
            (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
          }}
        >
        {gridW > 0 && gridH > 0 && (
          <div className="flex shrink-0 flex-col items-start">
            {/* Top column-number ruler (numbered from the right). Includes
                an invisible left spacer mirroring the segment-counts column
                so the ruler aligns with the grid cells. */}
            <div className="flex shrink-0 items-start gap-0">
              <div style={{ visibility: "hidden", height: 0, overflow: "hidden" }} aria-hidden>
                <RowSegmentCounts
 backgroundColor={config.backgroundColor}
                  grid={grid}
                  rows={rows}
                  cols={cols}
                  cellW={cellW}
                  cellH={cellH}
                  mode={segmentMode}
                  side={segmentSide}
                  renderSide="left"
                />
              </div>
              <div className="flex" style={{ paddingLeft: cellH < 6 ? 0 : Math.max(18, Math.min(11, Math.round(cellH * 0.5)) * 2.4) }}>
                <ColumnRuler cols={cols} cellW={cellW} />
              </div>
            </div>
            <div className="flex shrink-0 items-start gap-0">
              <RowSegmentCounts
 backgroundColor={config.backgroundColor}
                grid={grid}
                rows={rows}
                cols={cols}
                cellW={cellW}
                cellH={cellH}
                mode={segmentMode}
                side={segmentSide}
                renderSide="left"
              />
              <RowRuler rows={rows} cellH={cellH} />
          <ContextMenu>
            <ContextMenuTrigger asChild disabled={!selection || tool !== "select"}>
          <div
            className="relative shrink-0 rounded-lg bg-card shadow-[var(--shadow-cozy)] ring-1 ring-border/70"
            style={{ width: gridW, height: gridH, padding: 0 }}
            onPointerLeave={() => {
              if (pasteMode) onPasteHover(null, null);
            }}
          >
            <canvas
              ref={canvasRef}
              aria-label={`${cols} columns by ${rows} rows knitting canvas`}
              role="img"
              className="block h-full w-full select-none rounded-lg"
              style={{
                width: gridW,
                height: gridH,
                imageRendering: "pixelated",
              }}
            />
            <canvas
              ref={gridCanvasRef}
              aria-hidden
              className="pointer-events-none absolute inset-0 block h-full w-full select-none rounded-lg"
              style={{ width: gridW, height: gridH }}
            />
            <canvas
              ref={symbolCanvasRef}
              aria-hidden
              className="pointer-events-none absolute inset-0 block h-full w-full select-none rounded-lg"
              style={{ width: gridW, height: gridH }}
            />
            {/* Guidelines layer — purely visual; clicks are handled by the interaction layer above. */}
            {(guidelines.length > 0 || guideDraft) && (
              <svg
                aria-hidden
                className="pointer-events-none absolute inset-0"
                width={gridW}
                height={gridH}
                style={{ overflow: "visible" }}
              >
                {guidelines.map((g) => {
                  // Substitute the live preview while user is dragging this line.
                  const live = liveEdit && liveEdit.id === g.id ? liveEdit : g;
                  const x1 = live.x0 * cellW;
                  const y1 = live.y0 * cellH;
                  const x2 = live.x1 * cellW;
                  const y2 = live.y1 * cellH;
                  const selected = g.id === selectedGuidelineId;
                  const dash = live.style === "dashed" ? "8 5" : undefined;
                  return (
                    <g key={g.id}>
                      {selected && (
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke="white"
                          strokeOpacity={0.85}
                          strokeWidth={5}
                          strokeLinecap="round"
                          shapeRendering="geometricPrecision"
                        />
                      )}
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={live.color}
                        strokeWidth={2}
                        strokeLinecap={live.style === "dashed" ? "butt" : "round"}
                        strokeDasharray={dash}
                        shapeRendering="geometricPrecision"
                      />
                      {selected && (
                        <>
                          <circle cx={x1} cy={y1} r={4} fill={live.color} stroke="white" strokeWidth={1.5} />
                          <circle cx={x2} cy={y2} r={4} fill={live.color} stroke="white" strokeWidth={1.5} />
                        </>
                      )}
                    </g>
                  );
                })}
                {guideDraft && (
                  <line
                    x1={guideDraft.x0 * cellW}
                    y1={guideDraft.y0 * cellH}
                    x2={guideDraft.x1 * cellW}
                    y2={guideDraft.y1 * cellH}
                    stroke={selectedColor}
                    strokeWidth={2}
                    strokeOpacity={0.75}
                    strokeLinecap={tool === "guideline-dashed" ? "butt" : "round"}
                    strokeDasharray={tool === "guideline-dashed" ? "8 5" : undefined}
                    shapeRendering="geometricPrecision"
                  />
                )}
              </svg>
            )}
            <div
              className={`absolute inset-0 select-none ${cursorClass}`}
              style={{ touchAction: "none" }}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                if (spaceDown) return; // pan mode owns the gesture
                // In grading, only the dedicated region tools may interact with
                // the canvas. Existing region overlays (and their resize handles)
                // are rendered above this layer and still receive their own events.
                if (gradingMode && !isRegionTool(tool) && tool !== "ruler") return;
                if (isGuidelineTool(tool)) {
                  // Guideline interactions — operate in intersection space.
                  const f = fractionalCellFromEvent(e);
                  const tol = Math.max(0.25, 8 / Math.max(cellW, cellH));
                  const endpointTol = Math.max(0.4, 12 / Math.max(cellW, cellH));

                  // 1) Hit-test endpoints of the currently-selected line first
                  //    so users can grab a handle even if it overlaps another line.
                  if (selectedGuidelineId) {
                    const sel = guidelines.find((g) => g.id === selectedGuidelineId);
                    if (sel) {
                      const d0 = Math.hypot(f.x - sel.x0, f.y - sel.y0);
                      const d1 = Math.hypot(f.x - sel.x1, f.y - sel.y1);
                      if (d0 <= endpointTol && d0 <= d1) {
                        editGuideRef.current = {
                          id: sel.id,
                          mode: "p0",
                          startX: f.x,
                          startY: f.y,
                          original: sel,
                        };
                        setLiveEdit(sel);
                        return;
                      }
                      if (d1 <= endpointTol) {
                        editGuideRef.current = {
                          id: sel.id,
                          mode: "p1",
                          startX: f.x,
                          startY: f.y,
                          original: sel,
                        };
                        setLiveEdit(sel);
                        return;
                      }
                    }
                  }

                  // 2) Hit-test any line body → select + start whole-line drag.
                  let hit: Guideline | null = null;
                  for (let i = guidelines.length - 1; i >= 0; i--) {
                    const g = guidelines[i];
                    const d = distancePointToSegment(f.x, f.y, g.x0, g.y0, g.x1, g.y1);
                    if (d <= tol) {
                      hit = g;
                      break;
                    }
                  }
                  if (hit) {
                    onSelectGuideline(hit.id);
                    editGuideRef.current = {
                      id: hit.id,
                      mode: "whole",
                      startX: f.x,
                      startY: f.y,
                      original: hit,
                    };
                    setLiveEdit(hit);
                    return;
                  }

                  // 3) Empty space → begin drafting a new guideline.
                  const snap = snapToIntersection(f.x, f.y, cols, rows);
                  onSelectGuideline(null);
                  isDrawingGuideRef.current = true;
                  setGuideDraft({ x0: snap.x, y0: snap.y, x1: snap.x, y1: snap.y });
                  return;
                }
                const cell = cellFromEvent(e);
                if (!cell) return;
                (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
                const { r, c } = cell;
                if (pasteMode) {
                  onPasteCommit(r, c);
                  return;
                }
                if (isRegionTool(tool)) {
                  isRegionDraftingRef.current = true;
                  regionDraftAnchorRef.current = { r, c };
                  setRegionDraft({ r0: r, c0: c, r1: r, c1: c });
                  lastHoverRef.current = `${r}:${c}`;
                  return;
                }
                if (tool === "text") {
                  if (textObject) return;
                  onTextPlace(c + 0.5, r + 0.5);
                  return;
                }
                if (tool === "ruler") {
                  isRulingRef.current = true;
                  setRuler({ start: { r, c }, end: { r, c } });
                  lastHoverRef.current = `${r}:${c}`;
                  return;
                }
                if (tool === "select") {
                  // Selection resize (with optional Shift = adjust-bounds-only)
                  // is handled by the 8 handle elements rendered on top of the
                  // selection. No edge-detection on the canvas surface needed.
                  // If clicking inside an existing selection, start a move drag.
                  if (selection && isCellSelected(selection, r, c)) {
                    isMovingRef.current = true;
                    moveAnchorRef.current = { r, c };
                    setMoveOffset({ dr: 0, dc: 0 });
                    return;
                  }
                  isSelectingRef.current = true;
                  selectAnchorRef.current = { r, c };
                  // Snapshot prior state so undo can return to the previous
                  // selection rectangle (or null) after this drag.
                  onBeginSelectionStep();
                  onSelectionChange({ r0: r, c0: c, r1: r, c1: c });
                  return;
                }
                if (e.pointerType === "touch") {
                  // Delay touch painting briefly so a second finger can turn
                  // the gesture into a pinch zoom without leaving a dot.
                  clearPendingTouchStart();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  pendingTouchStartRef.current = {
                    r,
                    c,
                    x: e.clientX,
                    y: e.clientY,
                    timer: window.setTimeout(() => {
                      pendingTouchStartRef.current = null;
                      if (suppressTouchesRef.current) return;
                      isPaintingRef.current = true;
                      setIsPainting(true);
                      lastCellRef.current = null;
                      lastHoverRef.current = `${r}:${c}`;
                      paintFromEvent(r, c, false);
                    }, 140),
                  };
                  return;
                }
                isPaintingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                setIsPainting(true);
                lastCellRef.current = null;
                lastHoverRef.current = `${r}:${c}`;
                paintFromEvent(r, c, false);
              }}
              onPointerMove={(e) => {
                const pending = pendingTouchStartRef.current;
                if (pending && !suppressTouchesRef.current && tool !== "fill") {
                  if (touchStrokeStarted(pending, { x: e.clientX, y: e.clientY })) {
                    clearPendingTouchStart();
                    isPaintingRef.current = true;
                    setIsPainting(true);
                    lastCellRef.current = null;
                    paintFromEvent(pending.r, pending.c, false);
                  }
                }
                if (isPaintingRef.current && tool !== "fill") {
                  paintPointerSamples(e);
                  if (e.pointerType !== "touch") {
                    const cell = cellFromEvent(e);
                    setHoverCell((prev) => prev?.r === cell?.r && prev?.c === cell?.c ? prev : cell);
                  }
                  return;
                }
                if (selResizeRef.current) {
                  onSelResizeMove(e);
                  return;
                }
                if (isDrawingGuideRef.current && guideDraft) {
                  const f = fractionalCellFromEvent(e);
                  const constrained = constrainEndpoint(
                    guideDraft.x0,
                    guideDraft.y0,
                    f.x,
                    f.y,
                    e.ctrlKey || e.metaKey,
                  );
                  const snap = snapToIntersection(constrained.x, constrained.y, cols, rows);
                  setGuideDraft((prev) =>
                    prev ? { ...prev, x1: snap.x, y1: snap.y } : prev,
                  );
                  return;
                }
                if (editGuideRef.current) {
                  const f = fractionalCellFromEvent(e);
                  const ed = editGuideRef.current;
                  const o = ed.original;
                  if (ed.mode === "whole") {
                    // Snap translation in whole-intersection steps.
                    const dx = Math.round(f.x - ed.startX);
                    const dy = Math.round(f.y - ed.startY);
                    const nx0 = Math.max(0, Math.min(cols, o.x0 + dx));
                    const ny0 = Math.max(0, Math.min(rows, o.y0 + dy));
                    const nx1 = Math.max(0, Math.min(cols, o.x1 + dx));
                    const ny1 = Math.max(0, Math.min(rows, o.y1 + dy));
                    setLiveEdit({ ...o, x0: nx0, y0: ny0, x1: nx1, y1: ny1 });
                  } else {
                    // Move just one endpoint; constrain to H/V/diagonal vs the
                    // fixed end, then snap to a grid intersection.
                    const fixedX = ed.mode === "p0" ? o.x1 : o.x0;
                    const fixedY = ed.mode === "p0" ? o.y1 : o.y0;
                    const constrained = constrainEndpoint(
                      fixedX,
                      fixedY,
                      f.x,
                      f.y,
                      e.ctrlKey || e.metaKey,
                    );
                    const snap = snapToIntersection(constrained.x, constrained.y, cols, rows);
                    if (ed.mode === "p0") {
                      setLiveEdit({ ...o, x0: snap.x, y0: snap.y });
                    } else {
                      setLiveEdit({ ...o, x1: snap.x, y1: snap.y });
                    }
                  }
                  return;
                }
                const cell = cellFromEvent(e);
                // Always update hover indicator (cheap state — single object).
                if (cell) {
                  setHoverCell((prev) =>
                    prev && prev.r === cell.r && prev.c === cell.c ? prev : cell,
                  );
                } else if (hoverCell) {
                  setHoverCell(null);
                }
                // Only do work if some interaction is in flight or paste hover is active.
                if (
                  !isPaintingRef.current &&
                  !isSelectingRef.current &&
                  !isMovingRef.current &&
                  !isRulingRef.current &&
                  !isRegionDraftingRef.current &&
                  !pasteMode
                ) {
                  return;
                }
                if (!cell) return;
                queueMove(cell.r, cell.c);
              }}
              onPointerUp={(e) => {
                if (isPaintingRef.current && tool !== "fill") paintPointerSamples(e);
                if (e.pointerType === "touch" && pendingTouchStartRef.current) {
                  // Quick tap: the delay never elapsed — paint the single cell.
                  const p = pendingTouchStartRef.current;
                  clearPendingTouchStart();
                  if (!suppressTouchesRef.current) paintFromEvent(p.r, p.c, false);
                  return;
                }
                if (selResizeRef.current) {
                  endSelResize(e);
                  return;
                }
                if (isRegionDraftingRef.current) {
                  const draft = regionDraft;
                  isRegionDraftingRef.current = false;
                  regionDraftAnchorRef.current = null;
                  setRegionDraft(null);
                  const type = regionTypeFromTool(tool);
                  if (draft && type && onRegionDraftCommit) {
                    const r0 = Math.min(draft.r0, draft.r1);
                    const r1 = Math.max(draft.r0, draft.r1);
                    const c0 = Math.min(draft.c0, draft.c1);
                    const c1 = Math.max(draft.c0, draft.c1);
                    const w = c1 - c0 + 1;
                    const h = r1 - r0 + 1;
                    const isSingleCellClick = w === 1 && h === 1;
                    // If the floating region menu is open and the user just clicks
                    // a single cell without dragging, treat it as a dismiss — close
                    // the menu instead of creating a new 1-cell region.
                    if (isSingleCellClick && activeRegionId && onRegionMenuClose) {
                      onRegionMenuClose();
                    } else {
                      onRegionDraftCommit(type, { x: c0, y: r0, width: w, height: h });
                    }
                  }
                  return;
                }
                if (isDrawingGuideRef.current) {
                  isDrawingGuideRef.current = false;
                  const draft = guideDraft;
                  setGuideDraft(null);
                  if (draft && (draft.x0 !== draft.x1 || draft.y0 !== draft.y1)) {
                    const newGuide: Guideline = {
                      id: makeGuidelineId(),
                      x0: draft.x0,
                      y0: draft.y0,
                      x1: draft.x1,
                      y1: draft.y1,
                      color: selectedColor,
                      style: tool === "guideline-dashed" ? "dashed" : "solid",
                    };
                    onGuidelinesChange([...guidelines, newGuide]);
                    onSelectGuideline(newGuide.id);
                  }
                  return;
                }
                if (editGuideRef.current) {
                  const ed = editGuideRef.current;
                  const live = liveEdit;
                  editGuideRef.current = null;
                  setLiveEdit(null);
                  if (
                    live &&
                    (live.x0 !== ed.original.x0 ||
                      live.y0 !== ed.original.y0 ||
                      live.x1 !== ed.original.x1 ||
                      live.y1 !== ed.original.y1)
                  ) {
                    onGuidelinesChange(
                      guidelines.map((g) => (g.id === ed.id ? live : g)),
                    );
                  }
                  return;
                }
                if (isMovingRef.current) {
                  const off = moveOffset;
                  isMovingRef.current = false;
                  moveAnchorRef.current = null;
                  setMoveOffset(null);
                  if (off && (off.dr !== 0 || off.dc !== 0)) {
                    onMoveSelection(off.dr, off.dc);
                  }
                  return;
                }
                if (isSelectingRef.current) {
                  // Selection drag finished. History was snapshotted at drag
                  // start via onBeginSelectionStep, so undo will restore the
                  // previous selection rectangle (or null) automatically.
                  isSelectingRef.current = false;
                  selectAnchorRef.current = null;
                }
              }}
              onPointerLeave={() => {
                if (pasteMode) onPasteHover(null, null);
                lastHoverRef.current = null;
                setHoverCell(null);
              }}
            />

            {(tool === "rectangle" || tool === "circle") && !gradingMode && !covered && <RectangleOverlay
              kind={tool === "circle" ? "circle" : "rectangle"} shape={rectangle} cols={cols} rows={rows} cellW={cellW} cellH={cellH} color={selectedColor}
              onCommit={onRectangleCommit} onFinish={onRectangleFinish} onRemove={onRectangleRemove}
            />}

            {/* Hover indicator — tinted from selected color, glides between cells */}
            {(() => {
              const tint =
                tool === "eraser"
                  ? {
                      bg: "rgba(244, 143, 177, 0.4)",
                      ring: "rgba(244, 143, 177, 0.8)",
                    }
                  : hoverTintFromColor(selectedColor);
              return (
                <div
                  className="pointer-events-none absolute rounded-[1px] will-change-transform"
                  style={{
                    width: cellW,
                    height: cellH,
                    left: 0,
                    top: 0,
                    transform: `translate3d(${(hoverCell?.c ?? 0) * cellW}px, ${(hoverCell?.r ?? 0) * cellH}px, 0)`,
                    backgroundColor: tint.bg,
                    boxShadow: `inset 0 0 0 1px ${tint.ring}`,
                    opacity:
                      hoverCell &&
                      !pasteMode &&
                      !spaceDown &&
                      !isPainting &&
                      tool !== "text" &&
                      tool !== "ruler" &&
                      !isMovingRef.current &&
                      !overSelected
                        ? 1
                        : 0,
                    transition:
                      "transform 100ms ease-out, opacity 100ms ease-out, background-color 120ms ease-out, box-shadow 120ms ease-out",
                  }}
                />
              );
            })()}


            {/* Ruler overlay — line + cell-count label (ephemeral) */}
            {ruler && (() => {
              const x1 = (ruler.start.c + 0.5) * cellW;
              const y1 = (ruler.start.r + 0.5) * cellH;
              const x2 = (ruler.end.c + 0.5) * cellW;
              const y2 = (ruler.end.r + 0.5) * cellH;
              const dCols = Math.abs(ruler.end.c - ruler.start.c) + 1;
              const dRows = Math.abs(ruler.end.r - ruler.start.r) + 1;
              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2;
              return (
                <>
                  <svg
                    className="pointer-events-none absolute inset-0"
                    width={gridW}
                    height={gridH}
                    style={{ overflow: "visible" }}
                    aria-hidden
                  >
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="white"
                      strokeOpacity={0.7}
                      strokeWidth={3}
                      strokeLinecap="round"
                    />
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="oklch(0.45 0.18 28)"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeDasharray="4 3"
                    />
                    <circle cx={x1} cy={y1} r={3.5} fill="oklch(0.45 0.18 28)" stroke="white" strokeWidth={1.5} />
                    <circle cx={x2} cy={y2} r={3.5} fill="oklch(0.45 0.18 28)" stroke="white" strokeWidth={1.5} />
                  </svg>
                  <div
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-border/60 bg-card/95 px-2 py-0.5 font-mono text-[11px] font-semibold text-card-foreground shadow-[var(--shadow-soft)]"
                    style={{ left: midX, top: midY }}
                  >
                    {dCols} × {dRows}
                  </div>
                </>
              );
            })()}

            {/* Paste preview overlay (ghost stamp) */}
            {pasteRect && pastePreview && pasteHover && (
              <div
                className="pointer-events-none absolute"
                style={{
                  left: pasteRect.c0 * cellW,
                  top: pasteRect.r0 * cellH,
                  width: (pasteRect.c1 - pasteRect.c0 + 1) * cellW,
                  height: (pasteRect.r1 - pasteRect.r0 + 1) * cellH,
                }}
              >
                <div
                  className="grid h-full w-full rounded-[2px] opacity-75 ring-2 ring-dashed ring-primary"
                  style={{
                    gridTemplateColumns: `repeat(${pasteRect.c1 - pasteRect.c0 + 1}, ${cellW}px)`,
                    gridTemplateRows: `repeat(${pasteRect.r1 - pasteRect.r0 + 1}, ${cellH}px)`,
                  }}
                >
                  {Array.from(
                    { length: (pasteRect.r1 - pasteRect.r0 + 1) * (pasteRect.c1 - pasteRect.c0 + 1) },
                    (_, i) => {
                      const w = pasteRect.c1 - pasteRect.c0 + 1;
                      const dr = Math.floor(i / w);
                      const dc = i % w;
                      const sr = pasteRect.r0 - pasteHover.row + dr;
                      const sc = pasteRect.c0 - pasteHover.col + dc;
                      const v = pastePreview[sr]?.[sc] ?? null;
                      return (
                        <div
                          key={i}
                          className="border border-primary/30"
                          style={{ background: isNoStitch(v) ? NO_STITCH_FILL : (v ?? "transparent"), overflow: "hidden" }}
                        />
                      );
                    },
                  )}
                </div>
                <canvas
                  ref={pastePreviewSymbolCanvasRef}
                  className="pointer-events-none absolute inset-0"
                  style={{
                    width: (pasteRect.c1 - pasteRect.c0 + 1) * cellW,
                    height: (pasteRect.r1 - pasteRect.r0 + 1) * cellH,
                  }}
                />
              </div>
            )}

            {textObject && tool === "text" && (
              <TextOverlay
                object={textObject}
                cellW={cellW}
                cellH={cellH}
                gridRows={rows}
                gridCols={cols}
                onChange={onTextObjectChange}
                onConfirm={onTextConfirm}
                onCancel={onTextCancel}
              />
            )}

            {gradingRegions && gradingRegions.length > 0 &&
              gradingRegions.map((rg) => {
                const style = REGION_TYPE_STYLE[rg.type];
                const isAnchor = rg.type === "anchor";
                const isActive = rg.id === activeRegionId;
                const interactive = !!onRegionClick;
                const preview =
                  regionResizePreview && regionResizePreview.id === rg.id
                    ? regionResizePreview.rect
                    : { x: rg.x, y: rg.y, width: rg.width, height: rg.height };
                const left = preview.x * cellW;
                const top = preview.y * cellH;
                const width = preview.width * cellW;
                const height = preview.height * cellH;
                const canResize = !!onRegionResize;
                const HS = 10;
                const half = HS / 2;
                const handles: Array<{ key: RegionHandle; x: number; y: number; cursor: string }> = canResize
                  ? [
                      { key: "nw", x: 0, y: 0, cursor: "nwse-resize" },
                      { key: "n", x: width / 2, y: 0, cursor: "ns-resize" },
                      { key: "ne", x: width, y: 0, cursor: "nesw-resize" },
                      { key: "e", x: width, y: height / 2, cursor: "ew-resize" },
                      { key: "se", x: width, y: height, cursor: "nwse-resize" },
                      { key: "s", x: width / 2, y: height, cursor: "ns-resize" },
                      { key: "sw", x: 0, y: height, cursor: "nesw-resize" },
                      { key: "w", x: 0, y: height / 2, cursor: "ew-resize" },
                    ]
                  : [];
                return (
                  <div
                    key={rg.id}
                    role={interactive ? "button" : undefined}
                    tabIndex={interactive ? 0 : undefined}
                    onMouseDown={interactive ? (e) => {
                      e.stopPropagation();
                      onRegionClick?.(rg.id);
                    } : undefined}
                    className={`absolute rounded-[3px] border-2 ${style.fill} ${style.border} ${
                      interactive ? "cursor-pointer" : "pointer-events-none"
                    } ${isActive ? "ring-2 ring-primary ring-offset-1 ring-offset-background" : ""}`}
                    style={{ left, top, width, height }}
                  >
                    <span
                      className={`pointer-events-none absolute left-0 top-0 rounded-br-[3px] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide leading-none shadow-sm ${style.label}`}
                    >
                      {REGION_TYPE_LABEL[rg.type]}
                    </span>
                    {handles.map((h) => (
                      <div
                        key={h.key}
                        aria-label={`Resize region ${h.key}`}
                        title="Drag to resize region"
                        className="pointer-events-auto absolute z-30 rounded-sm border border-primary bg-card shadow-sm hover:bg-primary/30"
                        style={{
                          left: h.x - half,
                          top: h.y - half,
                          width: HS,
                          height: HS,
                          cursor: h.cursor,
                          touchAction: "none",
                        }}
                        onPointerDown={(e) => beginRegionResize(rg.id, h.key)(e)}
                        onPointerMove={onRegionResizeMove}
                        onPointerUp={endRegionResize}
                        onPointerCancel={endRegionResize}
                      />
                    ))}
                  </div>
                );
              })}

            {gradingRegions && gradingRegions.length > 0 &&
              gradingRegions.map((rg) => {
                if (rg.type !== "anchor") return null;
                const al = rg.alignment ?? defaultAnchorAlignment();
                const sides: Array<"left" | "right" | "top" | "bottom"> = [];
                if (al.horizontal === "left") sides.push("left");
                if (al.horizontal === "right") sides.push("right");
                if (al.vertical === "top") sides.push("top");
                if (al.vertical === "bottom") sides.push("bottom");
                if (sides.length === 0) return null;
                const left = rg.x * cellW;
                const top = rg.y * cellH;
                const width = rg.width * cellW;
                const height = rg.height * cellH;
                const cx = left + width / 2;
                const cy = top + height / 2;
                const ICON = 14;
                return (
                  <div key={`anchor-lines-${rg.id}`} className="pointer-events-none">
                    {sides.map((side) => {
                      let x1 = cx, y1 = cy, x2 = cx, y2 = cy;
                      if (side === "left") { x1 = left; x2 = 0; y1 = y2 = cy; }
                      else if (side === "right") { x1 = left + width; x2 = gridW; y1 = y2 = cy; }
                      else if (side === "top") { y1 = top; y2 = 0; x1 = x2 = cx; }
                      else if (side === "bottom") { y1 = top + height; y2 = gridH; x1 = x2 = cx; }
                      return (
                        <div key={side}>
                          <svg
                            className="absolute"
                            style={{ left: 0, top: 0, width: gridW, height: gridH, overflow: "visible" }}
                          >
                            <line
                              x1={x1}
                              y1={y1}
                              x2={x2}
                              y2={y2}
                              stroke="rgb(168 85 247)"
                              strokeWidth={1.5}
                              strokeDasharray="5 4"
                            />
                          </svg>
                          <div
                            className="absolute flex items-center justify-center rounded-full bg-purple-600 text-white shadow"
                            style={{
                              left: x2 - ICON / 2,
                              top: y2 - ICON / 2,
                              width: ICON,
                              height: ICON,
                            }}
                          >
                            <Anchor className="h-2.5 w-2.5" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}




            {regionDraft && (() => {
              const type = regionTypeFromTool(tool);
              if (!type) return null;
              const style = REGION_TYPE_STYLE[type];
              const r0 = Math.min(regionDraft.r0, regionDraft.r1);
              const r1 = Math.max(regionDraft.r0, regionDraft.r1);
              const c0 = Math.min(regionDraft.c0, regionDraft.c1);
              const c1 = Math.max(regionDraft.c0, regionDraft.c1);
              return (
                <div
                  className={`pointer-events-none absolute rounded-[3px] border-2 border-dashed ${style.fill} ${style.border}`}
                  style={{
                    left: c0 * cellW,
                    top: r0 * cellH,
                    width: (c1 - c0 + 1) * cellW,
                    height: (r1 - r0 + 1) * cellH,
                  }}
                />
              );
            })()}

            {gradingRegions && activeRegionId && (() => {
              const rg = gradingRegions.find((r) => r.id === activeRegionId);
              if (!rg) return null;
              const isAnchor = rg.type === "anchor";
              const isRepeat = rg.type === "repeat";
              return (
                <RegionFloatingMenu
                  left={rg.x * cellW}
                  top={rg.y * cellH}
                  width={rg.width * cellW}
                  regionType={rg.type}
                  alignment={isAnchor ? (rg.alignment ?? defaultAnchorAlignment()) : undefined}
                  onAlignmentChange={
                    isAnchor
                      ? (a: AnchorAlignment) => onAnchorAlignmentChange?.(rg.id, a)
                      : undefined
                  }
                  repeat={isRepeat ? (rg.repeat ?? defaultRepeatConfig()) : undefined}
                  onRepeatChange={
                    isRepeat
                      ? (cfg: RepeatRegionConfig) => onRepeatConfigChange?.(rg.id, cfg)
                      : undefined
                  }
                  onDelete={() => onDeleteActiveRegion?.()}
                  onClose={() => onRegionMenuClose?.()}
                />
              );
            })()}


            {norm && !pasteMode && (() => {
              const moving = moveOffset != null;
              const dr = moveOffset?.dr ?? 0;
              const dc = moveOffset?.dc ?? 0;
              const selW = (norm.c1 - norm.c0 + 1) * cellW;
              const selH = (norm.r1 - norm.r0 + 1) * cellH;
              return (
                <>
                  {/* Original-position outline (dimmed) shown while moving */}
                  {moving && (
                    <div
                      className="pointer-events-none absolute rounded-[2px] border-2 border-dashed border-primary/40"
                      style={{
                        left: norm.c0 * cellW,
                        top: norm.r0 * cellH,
                        width: selW,
                        height: selH,
                      }}
                    />
                  )}
                  {/* Selection rectangle — translates with drag while moving */}
                  <div
                    className={`pointer-events-none absolute rounded-[2px] bg-primary/10 shadow-[0_0_0_1px_var(--card)] ${duplicatedSelection ? "" : "border-2 border-dashed border-primary"}`}
                    style={{
                      left: norm.c0 * cellW,
                      top: norm.r0 * cellH,
                      width: selW,
                      height: selH,
                      transform: moving ? `translate(${dc * cellW}px, ${dr * cellH}px)` : undefined,
                    }}
                  >
                    {duplicatedSelection && (
                      <>
                        <div className="duplicate-selection-glow absolute inset-0 rounded-[2px] bg-primary/20" />
                        <svg
                          className="duplicate-selection-border pointer-events-none absolute inset-0"
                          width={selW}
                          height={selH}
                          viewBox={`0 0 ${selW} ${selH}`}
                          aria-hidden
                        >
                          <rect
                            x="1"
                            y="1"
                            width={Math.max(0, selW - 2)}
                            height={Math.max(0, selH - 2)}
                            rx="1.5"
                            fill="none"
                          />
                        </svg>
                      </>
                    )}
                  </div>
                  {/* Selection-resize preview: outline only when adjusting bounds (Shift-drag); scaled ghost when scaling via handles. */}
                  {selResizePreview && !moving && (() => {
                    const p = selResizePreview.sel;
                    const pW = (p.c1 - p.c0 + 1) * cellW;
                    const pH = (p.r1 - p.r0 + 1) * cellH;
                    const adjustOnly = selResizeRef.current?.adjustOnly ?? false;
                    if (adjustOnly) {
                      return (
                        <div
                          className="pointer-events-none absolute rounded-[2px] border-2 border-dashed border-primary"
                          style={{
                            left: p.c0 * cellW,
                            top: p.r0 * cellH,
                            width: pW,
                            height: pH,
                          }}
                        />
                      );
                    }
                    const originalColors: (string | null)[][] = [];
                    const originalSymbols: (string | null)[][] = [];
                    for (let r = norm.r0; r <= norm.r1; r++) {
                      const cRow: (string | null)[] = [];
                      const sRow: (string | null)[] = [];
                      for (let c = norm.c0; c <= norm.c1; c++) {
                        cRow.push(grid[r]?.[c] ?? null);
                        sRow.push(symbols[r]?.[c] ?? null);
                      }
                      originalColors.push(cRow);
                      originalSymbols.push(sRow);
                    }
                    const newW = p.c1 - p.c0 + 1;
                    const newH = p.r1 - p.r0 + 1;
                    const useTile = selResizePreview.tile;
                    const colorStamp = useTile
                      ? tileStamp(originalColors, newW, newH)
                      : scaleStamp(originalColors, newW, newH);
                    const symbolStamp = useTile
                      ? tileStamp(originalSymbols, newW, newH)
                      : scaleStamp(originalSymbols, newW, newH);
                    const bg = config.backgroundColor || "#ffffff";
                    const hideBg = !includeBackground;
                    const sameBg = (a: string | null) =>
                      a != null && a.toLowerCase() === bg.toLowerCase();
                    return (
                      <>
                        <div
                          className="pointer-events-none absolute opacity-80"
                          style={{
                            left: p.c0 * cellW,
                            top: p.r0 * cellH,
                            width: pW,
                            height: pH,
                            background: hideBg ? "transparent" : bg,
                            display: "grid",
                            gridTemplateColumns: `repeat(${newW}, ${cellW}px)`,
                            gridTemplateRows: `repeat(${newH}, ${cellH}px)`,
                          }}
                        >
                          {Array.from({ length: newW * newH }, (_, i) => {
                            const rr = Math.floor(i / newW);
                            const cc = i % newW;
                            const v = colorStamp[rr]?.[cc] ?? null;
                            const sym = symbolStamp[rr]?.[cc] ?? null;
                            const symObj = sym ? getSymbol(sym) : null;
                            const masked = hideBg && (v == null || sameBg(v));
                            const cellBg = masked ? "transparent" : (v ?? bg);
                            const ink = readableInk(cellBg === "transparent" ? bg : cellBg);
                            const fontSize = Math.max(6, Math.min(cellW, cellH) * 0.6);
                            return (
                              <div
                                key={i}
                                style={{
                                  background: cellBg,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  color: ink,
                                  fontSize: `${fontSize}px`,
                                  lineHeight: 1,
                                  overflow: "hidden",
                                }}
                              >
                                {masked ? "" : (symObj?.glyph ?? "")}
                              </div>
                            );
                          })}
                        </div>
                        <div
                          className="pointer-events-none absolute rounded-[2px] border-2 border-dashed border-primary"
                          style={{
                            left: p.c0 * cellW,
                            top: p.r0 * cellH,
                            width: pW,
                            height: pH,
                          }}
                        />
                      </>
                    );
                  })()}
                  {/* Selection-resize handles (8) — only when not moving */}
                  {!moving && (() => {
                    const HS = 10; // handle size in px
                    const half = HS / 2;
                    const left = norm.c0 * cellW;
                    const top = norm.r0 * cellH;
                    const right = left + selW;
                    const bottom = top + selH;
                    const midX = left + selW / 2;
                    const midY = top + selH / 2;
                    const baseCls =
                      "absolute z-30 rounded-sm border border-primary bg-card shadow-sm hover:bg-primary/30";
                    const handles: Array<{
                      key: SelResizeHandle;
                      x: number;
                      y: number;
                      cursor: string;
                      title: string;
                    }> = [
                      { key: "nw", x: left, y: top, cursor: "nwse-resize", title: "Resize" },
                      { key: "n", x: midX, y: top, cursor: "ns-resize", title: "Resize" },
                      { key: "ne", x: right, y: top, cursor: "nesw-resize", title: "Resize" },
                      { key: "e", x: right, y: midY, cursor: "ew-resize", title: "Resize" },
                      { key: "se", x: right, y: bottom, cursor: "nwse-resize", title: "Resize" },
                      { key: "s", x: midX, y: bottom, cursor: "ns-resize", title: "Resize" },
                      { key: "sw", x: left, y: bottom, cursor: "nesw-resize", title: "Resize" },
                      { key: "w", x: left, y: midY, cursor: "ew-resize", title: "Resize" },
                    ];
                    return (
                      <>
                        {handles.map((h) => (
                          <div
                            key={h.key}
                            role="separator"
                            aria-label={`Resize selection ${h.key}`}
                            title="Drag to adjust selection bounds · Shift to scale contents · Ctrl to tile as pattern · Shift+Ctrl to just adjust bounds · Alt on corner to lock aspect ratio"
                            className={baseCls}
                            style={{
                              left: h.x - half,
                              top: h.y - half,
                              width: HS,
                              height: HS,
                              cursor: h.cursor,
                              touchAction: "none",
                            }}
                            onPointerDown={(e) => beginSelResize(h.key)(e)}
                            onPointerMove={onSelResizeMove}
                            onPointerUp={endSelResize}
                            onPointerCancel={endSelResize}
                          />
                        ))}
                      </>
                    );
                  })()}
                  {/* Ghost preview of moved cells (colors + symbols on bg) */}
                  {moving && (() => {
                    const w = norm.c1 - norm.c0 + 1;
                    const h = norm.r1 - norm.r0 + 1;
                    const bg = config.backgroundColor || "#ffffff";
                    const hideBg = !includeBackground;
                    const sameBg = (a: string | null) =>
                      a != null && a.toLowerCase() === bg.toLowerCase();
                    const fontSize = Math.max(6, Math.min(cellW, cellH) * 0.6);
                    return (
                      <div
                        className="pointer-events-none absolute opacity-80"
                        style={{
                          left: norm.c0 * cellW,
                          top: norm.r0 * cellH,
                          width: selW,
                          height: selH,
                          transform: `translate(${dc * cellW}px, ${dr * cellH}px)`,
                          background: hideBg ? "transparent" : bg,
                          display: "grid",
                          gridTemplateColumns: `repeat(${w}, ${cellW}px)`,
                          gridTemplateRows: `repeat(${h}, ${cellH}px)`,
                        }}
                      >
                        {Array.from({ length: h * w }, (_, i) => {
                          const drr = Math.floor(i / w);
                          const dcc = i % w;
                          const v = grid[norm.r0 + drr]?.[norm.c0 + dcc] ?? null;
                          const sym = symbols[norm.r0 + drr]?.[norm.c0 + dcc] ?? null;
                          const symObj = sym ? getSymbol(sym) : null;
                          const masked = hideBg && (v == null || sameBg(v));
                          const cellBg = masked ? "transparent" : (v ?? bg);
                          return (
                            <div
                              key={i}
                              style={{
                                background: cellBg,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: readableInk(cellBg === "transparent" ? bg : cellBg),
                                fontSize: `${fontSize}px`,
                                lineHeight: 1,
                                overflow: "hidden",
                              }}
                            >
                              {masked ? "" : (symObj?.glyph ?? "")}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </>
              );
            })()}

            <MovableSelectionBar
              key={tool}
              left={(norm?.c0 ?? 0) * cellW}
              top={(norm?.r0 ?? 0) * cellH - 8}
              hidden={!norm || tool !== "select" || pasteMode || moveOffset != null || covered}
            >
              <button
                type="button"
                onClick={() => onIncludeBackgroundChange(!includeBackground)}
                aria-pressed={includeBackground}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium hover:bg-muted ${includeBackground ? "text-card-foreground" : "text-muted-foreground"}`}
                title={includeBackground ? "Background included — click to exclude background color" : "Background excluded — click to include background color"}
              >
                <Layers className="h-3.5 w-3.5" />
                {includeBackground ? "BG: on" : "BG: off"}
              </button>
              <span className="mx-0.5 h-4 w-px bg-border/70" aria-hidden />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onDuplicateSelection}
                className="h-auto flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-card-foreground hover:bg-muted"
                title="Duplicate selection"
              >
                <CopyPlus className="h-3.5 w-3.5" />
                Duplicate
              </Button>
              <span className="mx-0.5 h-4 w-px bg-border/70" aria-hidden />
              <button
                type="button"
                onClick={() => onTransformSelection("flipH")}
                className="flex items-center justify-center rounded-full p-1.5 text-card-foreground hover:bg-muted"
                title="Flip horizontal"
                aria-label="Flip selection horizontally"
              >
                <FlipHorizontal className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onTransformSelection("flipV")}
                className="flex items-center justify-center rounded-full p-1.5 text-card-foreground hover:bg-muted"
                title="Flip vertical"
                aria-label="Flip selection vertically"
              >
                <FlipVertical className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onTransformSelection("rotateCW")}
                className="flex items-center justify-center rounded-full p-1.5 text-card-foreground hover:bg-muted"
                title="Rotate 90° clockwise"
                aria-label="Rotate selection 90 degrees clockwise"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
              <span className="mx-0.5 h-4 w-px bg-border/70" aria-hidden />
              <button
                type="button"
                onClick={onDeleteSelection}
                className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-destructive hover:bg-destructive/10"
                title="Delete selection"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
              <button
                type="button"
                onClick={() => onSelectionChange(null)}
                className="rounded-full px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted"
                title="Clear selection"
              >
                Clear
              </button>
            </MovableSelectionBar>

            {/* Resize handles — drag any edge or corner to expand/shrink the canvas.
                Hidden in select tool so they don't intercept selection-edge drags. */}
            {tool !== "select" && (
              <>
            {/* Edges */}
            <div
              role="separator"
              aria-label="Resize canvas from right"
              title="Drag to resize columns (right)"
              onPointerDown={beginResize("right")}
              onPointerMove={onResizeMove}
              onPointerUp={endResize}
              onPointerCancel={endResize}
              className="group absolute top-0 z-20 flex h-full w-3 cursor-ew-resize items-center justify-center"
              style={{ left: gridW - 1, touchAction: "none" }}
            >
              <div className="h-12 w-1 rounded-full bg-primary/70 opacity-0 shadow-sm transition-opacity group-hover:opacity-100" />
            </div>
            <div
              role="separator"
              aria-label="Resize canvas from left"
              title="Drag to resize columns (left)"
              onPointerDown={beginResize("left")}
              onPointerMove={onResizeMove}
              onPointerUp={endResize}
              onPointerCancel={endResize}
              className="group absolute top-0 z-20 flex h-full w-3 cursor-ew-resize items-center justify-center"
              style={{ left: -2, touchAction: "none" }}
            >
              <div className="h-12 w-1 rounded-full bg-primary/70 opacity-0 shadow-sm transition-opacity group-hover:opacity-100" />
            </div>
            <div
              role="separator"
              aria-label="Resize canvas from bottom"
              title="Drag to resize rows (bottom)"
              onPointerDown={beginResize("bottom")}
              onPointerMove={onResizeMove}
              onPointerUp={endResize}
              onPointerCancel={endResize}
              className="group absolute left-0 z-20 flex h-3 w-full cursor-ns-resize items-center justify-center"
              style={{ top: gridH - 1, touchAction: "none" }}
            >
              <div className="h-1 w-12 rounded-full bg-primary/70 opacity-0 shadow-sm transition-opacity group-hover:opacity-100" />
            </div>
            <div
              role="separator"
              aria-label="Resize canvas from top"
              title="Drag to resize rows (top)"
              onPointerDown={beginResize("top")}
              onPointerMove={onResizeMove}
              onPointerUp={endResize}
              onPointerCancel={endResize}
              className="group absolute left-0 z-20 flex h-3 w-full cursor-ns-resize items-center justify-center"
              style={{ top: -2, touchAction: "none" }}
            >
              <div className="h-1 w-12 rounded-full bg-primary/70 opacity-0 shadow-sm transition-opacity group-hover:opacity-100" />
            </div>
            {/* Corners */}
            <div
              role="separator"
              aria-label="Resize canvas from bottom-right"
              title="Drag to resize"
              onPointerDown={beginResize("br")}
              onPointerMove={onResizeMove}
              onPointerUp={endResize}
              onPointerCancel={endResize}
              className="absolute z-20 h-3 w-3 cursor-nwse-resize rounded-sm border border-primary/40 bg-primary/20 opacity-50 transition-opacity hover:opacity-100 hover:bg-primary/40"
              style={{ left: gridW - 4, top: gridH - 4, touchAction: "none" }}
            />
            <div
              role="separator"
              aria-label="Resize canvas from top-left"
              title="Drag to resize"
              onPointerDown={beginResize("tl")}
              onPointerMove={onResizeMove}
              onPointerUp={endResize}
              onPointerCancel={endResize}
              className="absolute z-20 h-3 w-3 cursor-nwse-resize rounded-sm border border-primary/40 bg-primary/20 opacity-50 transition-opacity hover:opacity-100 hover:bg-primary/40"
              style={{ left: -8, top: -8, touchAction: "none" }}
            />
            <div
              role="separator"
              aria-label="Resize canvas from top-right"
              title="Drag to resize"
              onPointerDown={beginResize("tr")}
              onPointerMove={onResizeMove}
              onPointerUp={endResize}
              onPointerCancel={endResize}
              className="absolute z-20 h-3 w-3 cursor-nesw-resize rounded-sm border border-primary/40 bg-primary/20 opacity-50 transition-opacity hover:opacity-100 hover:bg-primary/40"
              style={{ left: gridW - 4, top: -8, touchAction: "none" }}
            />
            <div
              role="separator"
              aria-label="Resize canvas from bottom-left"
              title="Drag to resize"
              onPointerDown={beginResize("bl")}
              onPointerMove={onResizeMove}
              onPointerUp={endResize}
              onPointerCancel={endResize}
              className="absolute z-20 h-3 w-3 cursor-nesw-resize rounded-sm border border-primary/40 bg-primary/20 opacity-50 transition-opacity hover:opacity-100 hover:bg-primary/40"
              style={{ left: -8, top: gridH - 4, touchAction: "none" }}
            />
              </>
            )}

            {/* Resize preview outline (anchored relative to current grid origin) */}
            {resizePreview && (
              <div
                className="pointer-events-none absolute z-30 rounded-md border-2 border-dashed border-primary bg-primary/5"
                style={{
                  left: previewLeft,
                  top: previewTop,
                  width: previewW,
                  height: previewH,
                }}
              >
                <div className="absolute -bottom-6 right-0 rounded-full bg-primary px-2 py-0.5 font-mono text-[11px] text-primary-foreground shadow">
                  {previewCols} × {previewRows}
                </div>
              </div>
            )}

            {/* Right-side counts live as a sibling column below */}
          </div>
            </ContextMenuTrigger>
            <ContextMenuContent className="w-56">
              <ContextMenuCheckboxItem
                checked={includeBackground}
                onCheckedChange={(v) => onIncludeBackgroundChange(!!v)}
              >
                Include background color
              </ContextMenuCheckboxItem>
              <ContextMenuSeparator />
              <ContextMenuItem onSelect={() => onDuplicateSelection()}>
                <CopyPlus className="mr-2 h-3.5 w-3.5" /> Duplicate
              </ContextMenuItem>
              <ContextMenuItem onSelect={() => onTransformSelection("flipH")}>
                <FlipHorizontal className="mr-2 h-3.5 w-3.5" /> Flip horizontal
              </ContextMenuItem>
              <ContextMenuItem onSelect={() => onTransformSelection("flipV")}>
                <FlipVertical className="mr-2 h-3.5 w-3.5" /> Flip vertical
              </ContextMenuItem>
              <ContextMenuItem onSelect={() => onTransformSelection("rotateCW")}>
                <RotateCw className="mr-2 h-3.5 w-3.5" /> Rotate 90°
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem
                onSelect={() => onDeleteSelection()}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
              </ContextMenuItem>
              <ContextMenuItem onSelect={() => onSelectionChange(null)}>
                Clear selection
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
              <RowRuler rows={rows} cellH={cellH} />
              <RowSegmentCounts
 backgroundColor={config.backgroundColor}
                grid={grid}
                rows={rows}
                cols={cols}
                cellW={cellW}
                cellH={cellH}
                mode={segmentMode}
                side={segmentSide}
                renderSide="right"
              />
            </div>
            {/* Bottom column-number ruler — mirror the top ruler's layout. */}
            <div className="flex shrink-0 items-start gap-0">
              <div style={{ visibility: "hidden", height: 0, overflow: "hidden" }} aria-hidden>
                <RowSegmentCounts
 backgroundColor={config.backgroundColor}
                  grid={grid}
                  rows={rows}
                  cols={cols}
                  cellW={cellW}
                  cellH={cellH}
                  mode={segmentMode}
                  side={segmentSide}
                  renderSide="left"
                />
              </div>
              <div className="flex" style={{ paddingLeft: cellH < 6 ? 0 : Math.max(18, Math.min(11, Math.round(cellH * 0.5)) * 2.4) }}>
                <ColumnRuler cols={cols} cellW={cellW} />
              </div>
            </div>
          </div>
        )}
        </div>

        <div className="pointer-events-none absolute bottom-3 right-4 hidden rounded-full bg-card/85 px-3 py-1 font-mono text-[11px] text-muted-foreground shadow-[var(--shadow-soft)] backdrop-blur-sm md:block">
          {cols} × {rows} · {formatLengthPair(cols * stitchW, rows * stitchH, units)}
          {norm && !pasteMode && (
            <>
              {" · sel "}
              {norm.c1 - norm.c0 + 1}×{norm.r1 - norm.r0 + 1}
            </>
          )}
          {pasteMode && pasteStampSize && (
            <>
              {" · paste "}
              {pasteStampSize.cols}×{pasteStampSize.rows}
            </>
          )}
        </div>

        <div className="absolute bottom-3 left-4 hidden items-center gap-1 rounded-full border border-border/60 bg-card/90 p-1 shadow-[var(--shadow-soft)] backdrop-blur-sm md:flex">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= ZOOM_MIN + 1e-3}
            aria-label="Zoom out"
            title="Zoom out (Ctrl/Cmd+-)"
            className="flex h-7 w-7 items-center justify-center rounded-full text-card-foreground hover:bg-muted disabled:opacity-40"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={zoomReset}
            aria-label="Reset zoom"
            title="Fit to view (Ctrl/Cmd+0)"
            className="flex min-w-12 items-center justify-center gap-1 rounded-full px-2 py-1 font-mono text-[11px] text-card-foreground hover:bg-muted"
          >
            <Maximize2 className="h-3 w-3" />
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= ZOOM_MAX - 1e-3}
            aria-label="Zoom in"
            title="Zoom in (Ctrl/Cmd++)"
            className="flex h-7 w-7 items-center justify-center rounded-full text-card-foreground hover:bg-muted disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Mobile zoom: half-round tabs flush on the screen edge; pinch is the primary gesture.
            Portalled to <body> so the canvas card's backdrop-filter can't trap fixed positioning. */}
        {isMobileView && !covered &&
          createPortal(
            <div className="fixed right-0 top-1/2 z-50 flex -translate-y-1/2 flex-col gap-1">
              <Button
                variant="ghost"
                size="icon"
                type="button"
                onClick={zoomIn}
                disabled={zoom >= ZOOM_MAX - 1e-3}
                aria-label="Zoom in"
                className="h-20 w-6 rounded-l-full rounded-r-none bg-card/80 p-0 text-muted-foreground shadow-[var(--shadow-soft)] backdrop-blur-sm active:bg-muted active:text-card-foreground disabled:opacity-30 [&_svg]:size-3.5"
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                type="button"
                onClick={zoomOut}
                disabled={zoom <= ZOOM_MIN + 1e-3}
                aria-label="Zoom out"
                className="h-20 w-6 rounded-l-full rounded-r-none bg-card/80 p-0 text-muted-foreground shadow-[var(--shadow-soft)] backdrop-blur-sm active:bg-muted active:text-card-foreground disabled:opacity-30 [&_svg]:size-3.5"
              >
                <Minus className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                type="button"
                aria-label="Toggle canvas joystick"
                aria-pressed={joystickEnabled}
                title={joystickEnabled ? "Hide joystick" : "Show joystick"}
                onClick={() => setJoystickEnabled((enabled) => !enabled)}
                className="h-20 w-6 rounded-l-full rounded-r-none bg-card/80 p-0 text-muted-foreground shadow-[var(--shadow-soft)] backdrop-blur-sm active:bg-muted active:text-card-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground [&_svg]:size-3.5"
              >
                <Move className="h-3.5 w-3.5" />
              </Button>
            </div>,
            document.body,
          )}

        {isMobileView && !covered && joystickEnabled && <PanJoystick targetRef={scrollRef} />}

        {pasteMode && (
          <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-[11px] font-medium text-primary-foreground shadow-[var(--shadow-soft)]">
            Click to paste · Esc to cancel
          </div>
        )}

        {!pasteMode && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 items-center gap-1.5 md:flex"
          >
            <HintPill active={spaceDown} dim={hasZoomed && !spaceDown}>
              <Kbd>Space</Kbd>
              <span>to move canvas</span>
            </HintPill>
            {tool === "text" && textObject && (
              <HintPill active={ctrlDown}>
                <Kbd>Ctrl</Kbd>
                <span>to snap rotation 45°</span>
              </HintPill>
            )}
            {isGuidelineTool(tool) && (
              <HintPill active={ctrlDown}>
                <Kbd>Ctrl</Kbd>
                <span>to snap angle 45°</span>
              </HintPill>
            )}
            {(tool === "rectangle" || tool === "circle") && (
              <HintPill active={altDown}>
                <Kbd>Alt</Kbd>
                <span>to keep ratio</span>
              </HintPill>
            )}
            {tool === "select" && selection && (
              <SelectionHints
                shiftDown={shiftDown}
                ctrlDown={ctrlDown}
                altDown={altDown}
              />
            )}
            {tool === "text" && !textObject && (
              <HintPill>
                <span>Click on the canvas to place text</span>
              </HintPill>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function HintPill({
  active,
  dim,
  children,
}: {
  active?: boolean;
  dim?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium transition-all duration-300 ${
        active
          ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)] opacity-100"
          : dim
            ? "bg-card/70 text-muted-foreground opacity-50"
            : "bg-card/85 text-muted-foreground opacity-80 shadow-[var(--shadow-soft)]"
      }`}
    >
      {children}
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-current/40 bg-background/30 px-1 font-mono text-[10px] leading-none">
      {children}
    </kbd>
  );
}

function SelectionHints({
  shiftDown,
  ctrlDown,
  altDown,
}: {
  shiftDown: boolean;
  ctrlDown: boolean;
  altDown: boolean;
}) {
  const segments: Array<{ key: string; label: string; active: boolean; title: string }> = [
    { key: "Shift", label: "resize", active: shiftDown, title: "Hold Shift while dragging a handle to scale (resize) selection contents" },
    { key: "Ctrl", label: "repeat", active: ctrlDown, title: "Hold Ctrl while dragging a handle to tile selection as a repeating pattern (Shift+Ctrl reverts to plain bounds adjustment)" },
    { key: "Alt", label: "ratio", active: altDown, title: "Hold Alt on a corner handle to lock aspect ratio" },
  ];
  return (
    <div
      title={segments.map((s) => `${s.key}: ${s.title}`).join("\n")}
      className="flex items-center gap-2 rounded-full bg-card/85 px-3 py-1 text-[11px] font-medium text-muted-foreground opacity-80 shadow-[var(--shadow-soft)]"
    >
      {segments.map((s, i) => (
        <span key={s.key} className="flex items-center gap-2">
          {i > 0 && <span className="opacity-40">·</span>}
          <span
            className={`flex items-center gap-1 rounded-full px-1.5 py-0.5 transition-colors duration-200 ${
              s.active ? "bg-primary text-primary-foreground" : ""
            }`}
          >
            <Kbd>{s.key}</Kbd>
            <span>{s.label}</span>
          </span>
        </span>
      ))}
    </div>
  );
}

