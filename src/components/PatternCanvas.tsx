import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Copy, Trash2 } from "lucide-react";
import type { CanvasConfig } from "./CanvasConfigPanel";
import { isCellSelected, normalizeSelection, type Selection, type Tool } from "@/lib/tools";

interface Props {
  config: CanvasConfig;
  grid: (string | null)[][];
  tool: Tool;
  onCellInteract: (row: number, col: number, isDrag: boolean) => void;
  selection: Selection | null;
  onSelectionChange: (sel: Selection | null) => void;
  onDeleteSelection: () => void;
  onCopySelection: () => void;
}

export function PatternCanvas({
  config,
  grid,
  tool,
  onCellInteract,
  selection,
  onSelectionChange,
  onDeleteSelection,
  onCopySelection,
}: Props) {
  const { rows, cols, stitchGauge, rowGauge } = config;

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
  const cellW = Math.max(2, Math.min(cellWFromWidth, cellWFromHeight));
  const cellH = cellW / cellAspect;
  const gridW = cellW * cols;
  const gridH = cellH * rows;

  // Drag-paint state.
  const isPaintingRef = useRef(false);
  const lastCellRef = useRef<string | null>(null);

  // Selection drag state.
  const isSelectingRef = useRef(false);
  const selectAnchorRef = useRef<{ r: number; c: number } | null>(null);

  useEffect(() => {
    const stop = () => {
      isPaintingRef.current = false;
      lastCellRef.current = null;
      isSelectingRef.current = false;
      selectAnchorRef.current = null;
    };
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  const cursorClass =
    tool === "eraser"
      ? "cursor-cell"
      : tool === "select"
        ? "cursor-crosshair"
        : "cursor-crosshair";

  const paintFromEvent = (r: number, c: number, isDrag: boolean) => {
    const key = `${r}:${c}`;
    if (isDrag && lastCellRef.current === key) return;
    lastCellRef.current = key;
    onCellInteract(r, c, isDrag);
  };

  const norm = selection ? normalizeSelection(selection) : null;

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
        {gridW > 0 && gridH > 0 && (
          <div
            className="relative rounded-lg bg-card shadow-[var(--shadow-cozy)] ring-1 ring-border/70"
            style={{ width: gridW, height: gridH, padding: 0 }}
          >
            <div
              role="grid"
              aria-label={`${cols} columns by ${rows} rows knitting canvas`}
              className="grid h-full w-full overflow-hidden rounded-lg select-none"
              style={{
                gridTemplateColumns: `repeat(${cols}, ${cellW}px)`,
                gridTemplateRows: `repeat(${rows}, ${cellH}px)`,
                touchAction: "none",
              }}
            >
              {Array.from({ length: rows * cols }, (_, i) => {
                const r = Math.floor(i / cols);
                const c = i % cols;
                const fill = grid[r]?.[c] ?? null;
                const selected = isCellSelected(norm, r, c);
                return (
                  <button
                    key={i}
                    type="button"
                    role="gridcell"
                    aria-label={`Stitch row ${r + 1} column ${c + 1}`}
                    onPointerDown={(e) => {
                      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
                      if (tool === "select") {
                        isSelectingRef.current = true;
                        selectAnchorRef.current = { r, c };
                        onSelectionChange({ r0: r, c0: c, r1: r, c1: c });
                        return;
                      }
                      isPaintingRef.current = true;
                      lastCellRef.current = null;
                      paintFromEvent(r, c, false);
                    }}
                    onPointerEnter={() => {
                      if (tool === "select") {
                        if (!isSelectingRef.current || !selectAnchorRef.current) return;
                        const a = selectAnchorRef.current;
                        onSelectionChange({ r0: a.r, c0: a.c, r1: r, c1: c });
                        return;
                      }
                      if (!isPaintingRef.current) return;
                      if (tool === "fill") return;
                      paintFromEvent(r, c, true);
                    }}
                    className={`border border-border/50 transition-colors hover:brightness-95 focus:z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${cursorClass} ${
                      selected ? "ring-1 ring-inset ring-primary/60" : ""
                    }`}
                    style={{ background: fill ?? "var(--card)" }}
                  />
                );
              })}
            </div>

            {norm && (
              <>
                <div
                  className="pointer-events-none absolute rounded-[2px] border-2 border-dashed border-primary bg-primary/10 shadow-[0_0_0_1px_var(--card)]"
                  style={{
                    left: norm.c0 * cellW,
                    top: norm.r0 * cellH,
                    width: (norm.c1 - norm.c0 + 1) * cellW,
                    height: (norm.r1 - norm.r0 + 1) * cellH,
                  }}
                />
                <div
                  className="absolute z-10 flex -translate-y-full items-center gap-1 rounded-full border border-border/60 bg-card/95 p-1 shadow-[var(--shadow-cozy)] backdrop-blur-sm"
                  style={{
                    left: norm.c0 * cellW,
                    top: norm.r0 * cellH - 8,
                  }}
                >
                  <button
                    type="button"
                    onClick={onCopySelection}
                    className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-card-foreground hover:bg-muted"
                    title="Copy selection"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </button>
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
                </div>
              </>
            )}
          </div>
        )}

        <div className="pointer-events-none absolute bottom-3 right-4 rounded-full bg-card/85 px-3 py-1 font-mono text-[11px] text-muted-foreground shadow-[var(--shadow-soft)] backdrop-blur-sm">
          {cols} × {rows} · {(cols * stitchW).toFixed(1)} × {(rows * stitchH).toFixed(1)} cm
          {norm && (
            <>
              {" · sel "}
              {norm.c1 - norm.c0 + 1}×{norm.r1 - norm.r0 + 1}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
