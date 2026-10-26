import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { useUnits, formatLengthPair, formatGauge, formatLength, round2, gauge10cmToInch, gaugeInchTo10cm } from "@/lib/units";

export interface CanvasConfig {
  rows: number;
  cols: number;
  stitchGauge: number; // stitches per 10cm
  rowGauge: number; // rows per 10cm
  backgroundColor: string; // hex color used for empty cells / canvas background
}

interface Props {
  config: CanvasConfig;
  onChange: (next: CanvasConfig) => void;
}

function Field({
  label,
  hint,
  value,
  onChange,
  min = 1,
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
}) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-foreground">{label}</span>
        {hint && <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{hint}</span>}
      </div>
      <input
        type="number"
        min={min}
        step="any"
        value={Number.isFinite(value) ? value : ""}
        onChange={(e) => onChange(Math.max(min, Number(e.target.value) || min))}
        className="mt-1.5 w-full rounded-xl border border-border bg-card/80 px-3 py-2 text-sm text-foreground shadow-[var(--shadow-soft)] outline-none transition-colors focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}

export function CanvasConfigPanel({ config, onChange }: Props) {
  const { rows, cols, stitchGauge, rowGauge } = config;
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  const { units, isIn } = useUnits();

  const { aspect, stitchW, stitchH } = useMemo(() => {
    const w = 10 / stitchGauge;
    const h = 10 / rowGauge;
    return { aspect: w / h, stitchW: w, stitchH: h };
  }, [stitchGauge, rowGauge]);

  const PREVIEW_MAX = 180;
  const previewW = aspect >= 1 ? PREVIEW_MAX : PREVIEW_MAX * aspect;
  const previewH = aspect >= 1 ? PREVIEW_MAX / aspect : PREVIEW_MAX;

  const update = (patch: Partial<CanvasConfig>) => onChange({ ...config, ...patch });

  return (
    <section className="rounded-2xl border border-border/60 bg-card/70 p-5 shadow-[var(--shadow-soft)] backdrop-blur-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <div className="min-w-0 flex-1">
          <h2 className="font-display font-semibold text-foreground text-sm">{t.canvas.title}</h2>
          <p className="text-xs text-muted-foreground">{t.canvas.subtitle}</p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            <span className="rounded-md bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-foreground">
              {cols}×{rows} {t.canvas.stitchesAbbr}
            </span>
            <span className="rounded-md bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-foreground">
              {formatLengthPair(cols * stitchW, rows * stitchH, units)}
            </span>
            <span className="rounded-md bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {formatGauge(stitchGauge, rowGauge, units)}
            </span>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
      <>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Field label={t.canvas.rows} hint={t.canvas.count} value={rows} onChange={(n) => update({ rows: n })} />
        <Field label={t.canvas.columns} hint={t.canvas.count} value={cols} onChange={(n) => update({ cols: n })} />
        <Field
          label={t.canvas.stitchGauge}
          hint={isIn ? t.canvas.perInch : t.canvas.per10cm}
          min={isIn ? 0.25 : 1}
          value={isIn ? round2(gauge10cmToInch(stitchGauge)) : stitchGauge}
          onChange={(n) =>
            update({ stitchGauge: isIn ? Math.round(gaugeInchTo10cm(n) * 100) / 100 : n })
          }
        />
        <Field
          label={t.canvas.rowGauge}
          hint={isIn ? t.canvas.perInch : t.canvas.per10cm}
          min={isIn ? 0.25 : 1}
          value={isIn ? round2(gauge10cmToInch(rowGauge)) : rowGauge}
          onChange={(n) =>
            update({ rowGauge: isIn ? Math.round(gaugeInchTo10cm(n) * 100) / 100 : n })
          }
        />
      </div>

      <div className="mt-5 rounded-2xl border border-border/60 bg-accent/30 p-4">
        <div className="flex items-center justify-between">
          <p className="font-display text-sm font-semibold text-accent-foreground">{t.canvas.stitchShape}</p>
          <span className="rounded-full bg-card/80 px-2.5 py-0.5 font-mono text-[11px] text-foreground shadow-[var(--shadow-soft)]">
            {aspect.toFixed(2)} : 1
          </span>
        </div>

        <div className="mt-4 flex items-center justify-center" style={{ minHeight: PREVIEW_MAX + 20 }}>
          <div
            className="rounded-md border border-primary/30 shadow-[var(--shadow-soft)] transition-all"
            style={{
              width: previewW,
              height: previewH,
              background: "var(--gradient-yarn)",
            }}
            aria-label={t.canvas.proportionPreview}
          />
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-muted-foreground">
          <div className="rounded-lg bg-card/60 px-2.5 py-1.5">
            <dt className="uppercase tracking-wider">{t.canvas.width}</dt>
            <dd className="font-mono text-foreground">{formatLength(stitchW, units)}</dd>
          </div>
          <div className="rounded-lg bg-card/60 px-2.5 py-1.5">
            <dt className="uppercase tracking-wider">{t.canvas.height}</dt>
            <dd className="font-mono text-foreground">{formatLength(stitchH, units)}</dd>
          </div>
          <div className="col-span-2 rounded-lg bg-card/60 px-2.5 py-1.5">
            <dt className="uppercase tracking-wider">{t.canvas.fabricSize}</dt>
            <dd className="font-mono text-foreground">
              {formatLengthPair(cols * stitchW, rows * stitchH, units)}
            </dd>
          </div>
        </dl>
      </div>
      </>
      )}
    </section>
  );
}
