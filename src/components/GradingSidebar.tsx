import { Shirt, Info, Trash2 } from "lucide-react";
import {
  REGION_TYPE_LABEL,
  REGION_TYPE_STYLE,
  type GradingRegion,
  type GradingRegionType,
} from "@/lib/grading";

interface Props {
  rows: number;
  cols: number;
  hasSelection: boolean;
  regions: GradingRegion[];
  onAssignRegion: (type: GradingRegionType) => void;
  onRemoveRegion: (id: string) => void;
  onExitGrading: () => void;
}

const REGION_TYPES: GradingRegionType[] = ["anchor", "repeat", "growth"];

const REGION_HINT: Record<GradingRegionType, string> = {
  anchor: "Stays fixed when grading",
  repeat: "Tiles horizontally to grow width",
  growth: "Rows inserted to grow height",
};

/**
 * Right-side sidebar shown while the user is in Grading mode.
 *
 * Lets the user mark areas of the duplicated chart as Anchor / Repeat /
 * Growth regions. Regions are stored separately from chart pixels.
 * Scaling behavior is intentionally not implemented yet.
 */
export function GradingSidebar({
  rows,
  cols,
  hasSelection,
  regions,
  onAssignRegion,
  onRemoveRegion,
  onExitGrading,
}: Props) {
  return (
    <aside className="flex w-72 shrink-0 flex-col gap-5 overflow-y-auto border-r border-border/60 bg-sidebar/80 p-5 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <Shirt className="h-4 w-4 text-primary" />
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Grading
        </h2>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground/80">
        A non-destructive workspace for sizing variations. Your original chart
        on the main tab is untouched.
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

      <section className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Assign region
        </h3>
        <p className="mt-1 text-[11px] text-muted-foreground/80">
          {hasSelection
            ? "Tag the current selection as:"
            : "Select an area on the chart, then tag it as:"}
        </p>
        <div className="mt-3 flex flex-col gap-1.5">
          {REGION_TYPES.map((type) => {
            const style = REGION_TYPE_STYLE[type];
            return (
              <button
                key={type}
                type="button"
                disabled={!hasSelection}
                onClick={() => onAssignRegion(type)}
                className="group flex items-center gap-2.5 rounded-lg border border-border/60 bg-card/60 px-3 py-2 text-left text-xs font-medium text-card-foreground transition-colors hover:bg-card disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span
                  className={`h-3 w-3 shrink-0 rounded-sm ${style.swatch}`}
                  aria-hidden="true"
                />
                <span className="flex-1">
                  <span className="block">{REGION_TYPE_LABEL[type]}</span>
                  <span className="block text-[10px] font-normal text-muted-foreground">
                    {REGION_HINT[type]}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Regions ({regions.length})
        </h3>
        {regions.length === 0 ? (
          <p className="mt-2 text-[11px] text-muted-foreground/70">
            No regions yet.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-1.5">
            {regions.map((rg) => {
              const style = REGION_TYPE_STYLE[rg.type];
              return (
                <li
                  key={rg.id}
                  className="flex items-center gap-2 rounded-md border border-border/60 bg-card/60 px-2 py-1.5 text-xs"
                >
                  <span
                    className={`h-3 w-3 shrink-0 rounded-sm ${style.swatch}`}
                    aria-hidden="true"
                  />
                  <span className="flex-1 truncate">
                    <span className="font-medium">{REGION_TYPE_LABEL[rg.type]}</span>{" "}
                    <span className="text-muted-foreground tabular-nums">
                      {rg.width}×{rg.height}
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label="Remove region"
                    onClick={() => onRemoveRegion(rg.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-dashed border-border/60 bg-card/40 p-4">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Scaling tools (target measurements, proportional resampling) will
            use these regions to grade the chart. Coming soon.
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
