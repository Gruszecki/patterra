import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/TopBar";
import { ToolsSidebar } from "@/components/ToolsSidebar";
import { PatternCanvas } from "@/components/PatternCanvas";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import { YARN_PALETTE } from "@/lib/palette";
import { floodFill, type Tool } from "@/lib/tools";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Loop & Stitch — Knitting Pattern Studio" },
      {
        name: "description",
        content: "Design cozy, beautiful knitting patterns in a warm, handmade-inspired studio.",
      },
    ],
  }),
});

const DEFAULT_CONFIG: CanvasConfig = {
  rows: 40,
  cols: 30,
  stitchGauge: 22,
  rowGauge: 30,
};

type CellColor = string | null;

function makeGrid(rows: number, cols: number, prev?: CellColor[][]): CellColor[][] {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => prev?.[r]?.[c] ?? null),
  );
}

function Index() {
  const [config, setConfig] = useState<CanvasConfig>(DEFAULT_CONFIG);
  const [selectedColor, setSelectedColor] = useState<string>(YARN_PALETTE[1]);
  const [tool, setTool] = useState<Tool>("brush");
  const [grid, setGrid] = useState<CellColor[][]>(() =>
    makeGrid(DEFAULT_CONFIG.rows, DEFAULT_CONFIG.cols),
  );

  useEffect(() => {
    setGrid((prev) => {
      if (prev.length === config.rows && prev[0]?.length === config.cols) return prev;
      return makeGrid(config.rows, config.cols, prev);
    });
  }, [config.rows, config.cols]);

  // Single entry point for cell interactions. The canvas calls this on
  // initial click and on drag-over while the mouse is held down.
  const handleCellInteract = (row: number, col: number, isDrag: boolean) => {
    setGrid((prev) => {
      if (!prev[row]) return prev;

      if (tool === "fill") {
        // Flood fill only applies on the initial click, not on drag.
        if (isDrag) return prev;
        return floodFill(prev, row, col, selectedColor);
      }

      const nextValue: CellColor = tool === "eraser" ? null : selectedColor;
      if (prev[row][col] === nextValue) return prev;

      const next = prev.map((r) => r.slice());
      next[row][col] = nextValue;
      return next;
    });
  };

  return (
    <div className="flex h-screen flex-col">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <ToolsSidebar
          config={config}
          onConfigChange={setConfig}
          selectedColor={selectedColor}
          onSelectColor={setSelectedColor}
          tool={tool}
          onSelectTool={setTool}
        />
        <PatternCanvas
          config={config}
          grid={grid}
          tool={tool}
          onCellInteract={handleCellInteract}
        />
      </div>
    </div>
  );
}
