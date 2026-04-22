import { useI18n } from "@/hooks/use-i18n";

interface Props {
  color: string;
  onChange: (color: string) => void;
}

export function BackgroundColorButton({ color, onChange }: Props) {
  const hex = (color || "#ffffff").toLowerCase();
  const { t } = useI18n();
  return (
    <section className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="font-display text-sm font-semibold text-foreground">{t.background.title}</span>
          <span className="font-mono text-[11px] text-muted-foreground">{hex}</span>
        </div>
        <label
          className="relative h-7 w-7 cursor-pointer rounded-full border-2 border-card shadow-[var(--shadow-soft)]"
          style={{ background: hex }}
          title={t.background.pickColor}
        >
          <input
            type="color"
            value={hex}
            onChange={(e) => onChange(e.target.value.toLowerCase())}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label={t.background.canvasBgAria}
          />
        </label>
      </div>
      <p className="mt-2 whitespace-nowrap text-[10px] uppercase tracking-wider text-muted-foreground">
        {t.background.hint}
      </p>
    </section>
  );
}
