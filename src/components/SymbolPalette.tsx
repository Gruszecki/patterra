import { STITCH_SYMBOLS, getSymbol, type StitchSymbol } from "@/lib/symbols";

interface Props {
  selected: string;
  onSelect: (id: string) => void;
}

export function SymbolPalette({ selected, onSelect }: Props) {
  const current = getSymbol(selected);
  return (
    <section className="rounded-2xl border border-border/60 bg-accent/40 p-4 shadow-[var(--shadow-soft)]">
      <div className="flex items-baseline justify-between">
        <p className="font-display text-sm font-semibold text-accent-foreground">
          Stitch symbols
        </p>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {current?.label ?? "—"}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {STITCH_SYMBOLS.map((s: StitchSymbol) => {
          const isSelected = s.id === selected;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelect(s.id)}
              aria-pressed={isSelected}
              title={`${s.name} (${s.label})`}
              className={`group flex flex-col items-center justify-center gap-1 rounded-xl border bg-card/70 p-2 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-cozy)] ${
                isSelected
                  ? "border-primary/60 bg-primary/10 text-primary"
                  : "border-border/60 text-card-foreground hover:border-primary/40"
              }`}
            >
              <span className="font-mono text-2xl leading-none">{s.glyph}</span>
              <span className="text-[10px] font-medium">{s.label}</span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-[10px] leading-snug text-muted-foreground">
        Symbols sit on top of background colors and don't change the cell color.
      </p>
    </section>
  );
}
