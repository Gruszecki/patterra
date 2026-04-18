import { Brush, Eraser, Grid3x3, Palette, Scissors, Layers } from "lucide-react";

const tools = [
  { icon: Brush, label: "Stitch" },
  { icon: Eraser, label: "Erase" },
  { icon: Grid3x3, label: "Grid" },
  { icon: Palette, label: "Colors" },
  { icon: Layers, label: "Layers" },
  { icon: Scissors, label: "Trim" },
];

export function ToolsSidebar() {
  return (
    <aside className="flex w-64 flex-col gap-6 border-r border-border/60 bg-sidebar/80 p-5 backdrop-blur-sm">
      <div>
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Tools
        </h2>
        <p className="mt-1 text-xs text-muted-foreground/80">Pick something to start stitching</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {tools.map(({ icon: Icon, label }) => (
          <button
            key={label}
            className="group flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border border-border/60 bg-card/60 p-3 text-card-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:shadow-[var(--shadow-cozy)]"
          >
            <Icon className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-primary" />
            <span className="text-xs font-medium">{label}</span>
          </button>
        ))}
      </div>

      <div className="mt-auto rounded-2xl border border-border/60 bg-accent/40 p-4 shadow-[var(--shadow-soft)]">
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
