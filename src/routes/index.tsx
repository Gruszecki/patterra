import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/TopBar";
import { ToolsSidebar } from "@/components/ToolsSidebar";
import { PatternCanvas } from "@/components/PatternCanvas";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";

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

function Index() {
  const [config, setConfig] = useState<CanvasConfig>(DEFAULT_CONFIG);

  return (
    <div className="flex h-screen flex-col">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <ToolsSidebar config={config} onConfigChange={setConfig} />
        <PatternCanvas config={config} />
      </div>
    </div>
  );
}
