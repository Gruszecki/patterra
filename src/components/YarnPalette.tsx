import { Check } from "lucide-react";
import { YARN_PALETTE } from "@/lib/palette";

interface Props {
  selected: string;
  onSelect: (color: string) => void;
}

export function YarnPalette({ selected, onSelect }: Props) {
  return (
    <section className="rounded-2xl border border-border/60 bg-accent/40 p-4 shadow-[var(--shadow-soft)]">
      <div className="flex items-baseline justify-between">
        <p className="font-display text-sm font-semibold text-accent-foreground">Yarn palette</p>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {selected}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-6 gap-2">
        {YARN_PALETTE.map((c) => {
          const isSelected = c.toLowerCase() === selected.toLowerCase();
          return (
            <button
              key={c}
              type="button"
              onClick={() => onSelect(c)}
              aria-label={`Select yarn color ${c}`}
              aria-pressed={isSelected}
              className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-[var(--shadow-soft)] transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
                isSelected ? "border-foreground" : "border-card"
              }`}
              style={{ background: c }}
            >
              {isSelected && (
                <Check
                  className="h-3.5 w-3.5"
                  style={{ color: getReadableInk(c) }}
                  strokeWidth={3}
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

// Pick black or white ink based on perceived luminance of a hex color.
function getReadableInk(hex: string): string {
  const h = hex.replace("#", "");
  if (h.length !== 6) return "#000";
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.6 ? "#000" : "#fff";
}
