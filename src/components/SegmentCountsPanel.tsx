import { ArrowLeftRight, Hash, Rows3, AlignJustify } from "lucide-react";
import type { SegmentCountMode, SegmentSide } from "@/lib/segments";
import { useI18n } from "@/hooks/use-i18n";

interface Props {
  mode: SegmentCountMode;
  onModeChange: (mode: SegmentCountMode) => void;
  side: SegmentSide;
  onSwitchSide: () => void;
}

export function SegmentCountsPanel({ mode, onModeChange, side, onSwitchSide }: Props) {
  const { t } = useI18n();
  const sideLabel = side === "right" ? t.segments.sideRight : t.segments.sideLeft;
  const switchHint =
    mode === "single"
      ? t.segments.onSideHint(sideLabel)
      : mode === "alt"
        ? t.segments.altSideHint(sideLabel)
        : t.segments.switchHint;

  const OPTIONS: { id: SegmentCountMode; label: string; icon: typeof Hash }[] = [
    { id: "off", label: t.segments.off, icon: Hash },
    { id: "single", label: t.segments.single, icon: AlignJustify },
    { id: "alt", label: t.segments.alt, icon: Rows3 },
  ];

  return (
    <section className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-sm font-semibold text-foreground">{t.segments.title}</h2>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {t.segments.perRow}
        </span>
      </div>
      <p className="mt-0.5 text-xs text-muted-foreground">{t.segments.description}</p>

      <div
        role="radiogroup"
        aria-label={t.segments.title}
        className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-border/60 bg-muted/40 p-1"
      >
        {OPTIONS.map(({ id, label, icon: Icon }) => {
          const active = mode === id;
          return (
            <button
              key={id}
              role="radio"
              type="button"
              aria-checked={active}
              onClick={() => onModeChange(id)}
              title={label}
              className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[11px] font-medium transition-all ${
                active
                  ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
                  : "text-muted-foreground hover:bg-card hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onSwitchSide}
        disabled={mode === "off"}
        title={switchHint}
        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-border/60 bg-card/60 px-2 py-1.5 text-xs font-medium text-card-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[var(--shadow-cozy)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
      >
        <ArrowLeftRight className="h-3.5 w-3.5" />
        {t.segments.switchSides}
      </button>
    </section>
  );
}
