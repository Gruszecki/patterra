import { useI18n } from "@/hooks/use-i18n";
import type { GuidelineStyle } from "@/lib/guidelines";
import { Trash2 } from "lucide-react";

interface Props {
  color: string;
  onColorChange: (c: string) => void;
  style: GuidelineStyle;
  onStyleChange: (s: GuidelineStyle) => void;
  hasSelected: boolean;
  onDeleteSelected: () => void;
  count: number;
  onClearAll: () => void;
}

export function GuidelinePanel({
  color,
  onColorChange,
  style,
  onStyleChange,
  hasSelected,
  onDeleteSelected,
  count,
  onClearAll,
}: Props) {
  const { t } = useI18n();
  return (
    <section className="rounded-2xl border border-border/60 bg-accent/40 p-4 shadow-[var(--shadow-soft)]">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {t.guidelines.title}
        </h3>
        <span className="rounded-full bg-muted/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
          {count}
        </span>
      </div>
      <p className="mb-3 text-xs text-muted-foreground/80">{t.guidelines.subtitle}</p>

      <label className="mb-3 flex items-center justify-between gap-3 text-xs font-medium text-card-foreground">
        <span>{t.guidelines.color}</span>
        <input
          type="color"
          value={color}
          onChange={(e) => onColorChange(e.target.value)}
          aria-label={t.guidelines.color}
          className="h-7 w-12 cursor-pointer rounded-md border border-border/60 bg-transparent p-0"
        />
      </label>

      <div
        role="tablist"
        aria-label={t.guidelines.style}
        className="mb-3 grid grid-cols-2 gap-1 rounded-xl border border-border/60 bg-muted/40 p-1"
      >
        <button
          role="tab"
          type="button"
          aria-selected={style === "solid"}
          onClick={() => onStyleChange("solid")}
          className={`rounded-lg px-2 py-1.5 text-xs font-medium transition-all ${
            style === "solid"
              ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
              : "text-muted-foreground hover:bg-card hover:text-foreground"
          }`}
        >
          {t.guidelines.solid}
        </button>
        <button
          role="tab"
          type="button"
          aria-selected={style === "dashed"}
          onClick={() => onStyleChange("dashed")}
          className={`rounded-lg px-2 py-1.5 text-xs font-medium transition-all ${
            style === "dashed"
              ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
              : "text-muted-foreground hover:bg-card hover:text-foreground"
          }`}
        >
          {t.guidelines.dashed}
        </button>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onDeleteSelected}
          disabled={!hasSelected}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border/60 bg-card px-2 py-1.5 text-xs font-medium text-destructive shadow-[var(--shadow-soft)] transition-all hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-3.5 w-3.5" />
          {t.guidelines.deleteSelected}
        </button>
        <button
          type="button"
          onClick={onClearAll}
          disabled={count === 0}
          className="rounded-lg border border-border/60 bg-card px-2 py-1.5 text-xs font-medium text-muted-foreground shadow-[var(--shadow-soft)] transition-all hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t.guidelines.clearAll}
        </button>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground/80">
        {t.guidelines.hint}
      </p>
    </section>
  );
}
