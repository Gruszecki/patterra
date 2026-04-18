import { Brush, Eraser, Grid3x3, Palette, Scissors, Layers } from "lucide-react";
import { CanvasConfigPanel, type CanvasConfig } from "./CanvasConfigPanel";

const tools = [
  { icon: Brush, label: "Stitch" },
  { icon: Eraser, label: "Erase" },
  { icon: Grid3x3, label: "Grid" },
  { icon: Palette, label: "Colors" },
  { icon: Layers, label: "Layers" },
  { icon: Scissors, label: "Trim" },
];

interface Props {
  config: CanvasConfig;
  onConfigChange: (next: CanvasConfig) => void;
}

export function ToolsSidebar({ config, onConfigChange }: Props) {
  return (
    <aside className="flex w-72 shrink-0 flex-col gap-5 overflow-y-auto border-r border-border/60 bg-sidebar/80 p-5 backdrop-blur-sm">
      <div>
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Tools
        </h2>
        <p className="mt-1 text-xs text-muted-foreground/80">Pick something to start stitching</p>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {tools.map(({ icon: Icon, label }) => (
          <button
            key={label}
            className="group flex aspect-square flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/60 bg-card/60 p-2 text-card-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:shadow-[var(--shadow-cozy)]"
          >
            <Icon className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
            <span className="text-[10px] font-medium">{label}</span>
          </button>
        ))}
      </div>

      <CanvasConfigPanel config={config} onChange={onConfigChange} />

      <div className="rounded-2xl border border-border/60 bg-accent/40 p-4 shadow-[var(--shadow-soft)]">
        <p className="font-display text-sm font-semibold text-accent-foreground">Yarn palette</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"].map((c) => (
            <span
              key={c}
              className="h-7 w-7 rounded-full border-2 border-card shadow-[var(--shadow-soft)]"
              style={{ background: c }}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}
