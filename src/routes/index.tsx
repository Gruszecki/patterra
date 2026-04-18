import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/TopBar";
import { ToolsSidebar } from "@/components/ToolsSidebar";
import { PatternCanvas } from "@/components/PatternCanvas";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import { YARN_PALETTE } from "@/lib/palette";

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

// null cell = empty stitch; string = hex color
type CellColor = string | null;

function makeGrid(rows: number, cols: number, prev?: CellColor[][]): CellColor[][] {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => prev?.[r]?.[c] ?? null),
  );
}

function Index() {
  const [config, setConfig] = useState<CanvasConfig>(DEFAULT_CONFIG);
  const [selectedColor, setSelectedColor] = useState<string>(YARN_PALETTE[1]);
  const [grid, setGrid] = useState<CellColor[][]>(() =>
    makeGrid(DEFAULT_CONFIG.rows, DEFAULT_CONFIG.cols),
  );

  // Keep grid dimensions in sync with config, preserving existing cell colors.
  useEffect(() => {
    setGrid((prev) => {
      if (prev.length === config.rows && prev[0]?.length === config.cols) return prev;
      return makeGrid(config.rows, config.cols, prev);
    });
  }, [config.rows, config.cols]);

  const handlePaintCell = (row: number, col: number) => {
    setGrid((prev) => {
      const next = prev.map((r) => r.slice());
      next[row][col] = selectedColor;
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
        />
        <PatternCanvas config={config} grid={grid} onPaintCell={handlePaintCell} />
      </div>
    </div>
  );
}
