import { Sparkles, Info } from "lucide-react";

interface Props {
  rows: number;
  cols: number;
  onExitGrading: () => void;
}

/**
 * Right-side sidebar shown while the user is in Grading mode.
 *
 * This is a non-destructive workspace: the original chart is preserved on the
 * main tab, and any edits made here live in a separate undo history. Scaling
 * controls will be added in a follow-up — for now this panel only frames the
 * workspace and surfaces basic chart info.
 */
export function GradingSidebar({ rows, cols, onExitGrading }: Props) {
  return (
    <aside className="flex w-72 shrink-0 flex-col gap-5 overflow-y-auto border-l border-border/60 bg-sidebar/80 p-5 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Grading
        </h2>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground/80">
        A separate, non-destructive workspace for sizing variations. Your original
        chart on the main tab is untouched.
      </p>

      <section className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Workspace
        </h3>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <dt className="text-muted-foreground">Rows</dt>
          <dd className="text-right font-medium tabular-nums">{rows}</dd>
          <dt className="text-muted-foreground">Columns</dt>
          <dd className="text-right font-medium tabular-nums">{cols}</dd>
        </dl>
      </section>

      <section className="rounded-2xl border border-dashed border-border/60 bg-card/40 p-4">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Scaling tools (stitch &amp; row gauges, target measurements,
            proportional resampling) will appear here soon.
          </p>
        </div>
      </section>

      <button
        type="button"
        onClick={onExitGrading}
        className="mt-auto rounded-lg border border-border/60 bg-card/60 px-3 py-2 text-xs font-medium text-card-foreground transition-colors hover:bg-card"
      >
        Exit grading
      </button>
    </aside>
  );
}
