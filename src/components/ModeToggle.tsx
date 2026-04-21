import { Palette, Hash } from "lucide-react";
import type { LayerMode } from "@/lib/layers";

interface Props {
  mode: LayerMode;
  onChange: (mode: LayerMode) => void;
}

export function ModeToggle({ mode, onChange }: Props) {
  return (
    <div
      role="tablist"
      aria-label="Editing layer"
      className="grid grid-cols-2 gap-1 rounded-xl border border-border/60 bg-muted/40 p-1 shadow-[var(--shadow-soft)]"
    >
      <button
        role="tab"
        type="button"
        aria-selected={mode === "color"}
        onClick={() => onChange("color")}
        className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-all ${
          mode === "color"
            ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
            : "text-muted-foreground hover:bg-card hover:text-foreground"
        }`}
      >
        <Palette className="h-3.5 w-3.5" />
        Color
      </button>
      <button
        role="tab"
        type="button"
        aria-selected={mode === "symbol"}
        onClick={() => onChange("symbol")}
        className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-all ${
          mode === "symbol"
            ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
            : "text-muted-foreground hover:bg-card hover:text-foreground"
        }`}
      >
        <Hash className="h-3.5 w-3.5" />
        Symbols
      </button>
    </div>
  );
}
