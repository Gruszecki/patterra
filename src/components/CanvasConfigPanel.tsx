import { useMemo } from "react";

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
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-foreground">{label}</span>
        {hint && <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{hint}</span>}
      </div>
      <input
        type="number"
        min={1}
        value={Number.isFinite(value) ? value : ""}
        onChange={(e) => onChange(Math.max(1, Number(e.target.value) || 1))}
        className="mt-1.5 w-full rounded-xl border border-border bg-card/80 px-3 py-2 text-sm text-foreground shadow-[var(--shadow-soft)] outline-none transition-colors focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}

export function CanvasConfigPanel({ config, onChange }: Props) {
  const { rows, cols, stitchGauge, rowGauge } = config;

  // stitch width in cm = 10 / stitchGauge; stitch height in cm = 10 / rowGauge
  // aspect ratio = width / height = rowGauge / stitchGauge
  const { aspect, stitchW, stitchH } = useMemo(() => {
    const w = 10 / stitchGauge;
    const h = 10 / rowGauge;
    return { aspect: w / h, stitchW: w, stitchH: h };
  }, [stitchGauge, rowGauge]);

  // Build a preview box scaled to fit, preserving real aspect ratio
  const PREVIEW_MAX = 180;
  const previewW = aspect >= 1 ? PREVIEW_MAX : PREVIEW_MAX * aspect;
  const previewH = aspect >= 1 ? PREVIEW_MAX / aspect : PREVIEW_MAX;

  const update = (patch: Partial<CanvasConfig>) => onChange({ ...config, ...patch });

  return (
    <section className="rounded-2xl border border-border/60 bg-card/70 p-5 shadow-[var(--shadow-soft)] backdrop-blur-sm">
      <header className="mb-4">
        <h2 className="font-display text-base font-semibold text-foreground">Canvas setup</h2>
        <p className="text-xs text-muted-foreground">Define your pattern dimensions and gauge</p>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Rows" hint="count" value={rows} onChange={(n) => update({ rows: n })} />
        <Field label="Columns" hint="count" value={cols} onChange={(n) => update({ cols: n })} />
        <Field
          label="Stitch gauge"
          hint="per 10cm"
          value={stitchGauge}
          onChange={(n) => update({ stitchGauge: n })}
        />
        <Field
          label="Row gauge"
          hint="per 10cm"
          value={rowGauge}
          onChange={(n) => update({ rowGauge: n })}
        />
      </div>

      <label className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-border bg-card/80 px-3 py-2 shadow-[var(--shadow-soft)]">
        <div>
          <div className="text-sm font-medium text-foreground">Background</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Empty cells use this color
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-muted-foreground">
            {config.backgroundColor}
          </span>
          <label
            className="relative h-7 w-7 cursor-pointer rounded-full border-2 border-card shadow-[var(--shadow-soft)]"
            style={{ background: config.backgroundColor }}
            title="Pick background color"
          >
            <input
              type="color"
              value={config.backgroundColor}
              onChange={(e) => update({ backgroundColor: e.target.value })}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              aria-label="Canvas background color"
            />
          </label>
        </div>
      </label>

      <div className="mt-5 rounded-2xl border border-border/60 bg-accent/30 p-4">
        <div className="flex items-center justify-between">
          <p className="font-display text-sm font-semibold text-accent-foreground">Stitch shape</p>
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
            aria-label="Stitch proportion preview"
          />
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-muted-foreground">
          <div className="rounded-lg bg-card/60 px-2.5 py-1.5">
            <dt className="uppercase tracking-wider">Width</dt>
            <dd className="font-mono text-foreground">{stitchW.toFixed(2)} cm</dd>
          </div>
          <div className="rounded-lg bg-card/60 px-2.5 py-1.5">
            <dt className="uppercase tracking-wider">Height</dt>
            <dd className="font-mono text-foreground">{stitchH.toFixed(2)} cm</dd>
          </div>
          <div className="col-span-2 rounded-lg bg-card/60 px-2.5 py-1.5">
            <dt className="uppercase tracking-wider">Fabric size</dt>
            <dd className="font-mono text-foreground">
              {(cols * stitchW).toFixed(1)} × {(rows * stitchH).toFixed(1)} cm
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
