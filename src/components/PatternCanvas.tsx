import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CanvasConfig } from "./CanvasConfigPanel";
import type { Tool } from "@/lib/tools";

interface Props {
  config: CanvasConfig;
  grid: (string | null)[][];
  tool: Tool;
  onCellInteract: (row: number, col: number, isDrag: boolean) => void;
}

export function PatternCanvas({ config, grid, tool, onCellInteract }: Props) {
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

  // Drag-paint state. We track whether the pointer is down and the last cell
  // we painted to avoid redundant state updates while moving within one cell.
  const isPaintingRef = useRef(false);
  const lastCellRef = useRef<string | null>(null);

  // Release drag on global pointerup so dragging out of the grid still ends.
  useEffect(() => {
    const stop = () => {
      isPaintingRef.current = false;
      lastCellRef.current = null;
    };
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  const cursorClass =
    tool === "eraser" ? "cursor-cell" : tool === "fill" ? "cursor-crosshair" : "cursor-crosshair";

  const paintFromEvent = (
    e: React.PointerEvent<HTMLButtonElement>,
    r: number,
    c: number,
    isDrag: boolean,
  ) => {
    const key = `${r}:${c}`;
    if (isDrag && lastCellRef.current === key) return;
    lastCellRef.current = key;
    onCellInteract(r, c, isDrag);
  };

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
            className="rounded-lg bg-card shadow-[var(--shadow-cozy)] ring-1 ring-border/70"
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
                return (
                  <button
                    key={i}
                    type="button"
                    role="gridcell"
                    aria-label={`Stitch row ${r + 1} column ${c + 1}`}
                    onPointerDown={(e) => {
                      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
                      isPaintingRef.current = true;
                      lastCellRef.current = null;
                      paintFromEvent(e, r, c, false);
                    }}
                    onPointerEnter={(e) => {
                      if (!isPaintingRef.current) return;
                      // Fill tool is single-shot; no drag behavior.
                      if (tool === "fill") return;
                      paintFromEvent(e, r, c, true);
                    }}
                    className={`border border-border/50 transition-colors hover:brightness-95 focus:z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${cursorClass}`}
                    style={{ background: fill ?? "var(--card)" }}
                  />
                );
              })}
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute bottom-3 right-4 rounded-full bg-card/85 px-3 py-1 font-mono text-[11px] text-muted-foreground shadow-[var(--shadow-soft)] backdrop-blur-sm">
          {cols} × {rows} · {(cols * stitchW).toFixed(1)} × {(rows * stitchH).toFixed(1)} cm
        </div>
      </div>
    </main>
  );
}
