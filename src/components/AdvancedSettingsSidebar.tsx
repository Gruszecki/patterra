import { Settings2, Sparkles } from "lucide-react";

/**
 * Right-hand panel reserved for advanced settings.
 * Currently a placeholder — future home for export options
 * (used symbols description, replace colors with symbols for B&W
 * printing) and grading options.
 */
export function AdvancedSettingsSidebar() {
  return (
    <aside className="flex w-72 shrink-0 flex-col gap-5 overflow-y-auto border-l border-border/60 bg-sidebar/80 p-5 backdrop-blur-sm">
      <div>
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <Settings2 className="h-4 w-4" />
          Advanced
        </h2>
        <p className="mt-1 text-xs text-muted-foreground/80">
          More controls for your pattern.
        </p>
      </div>

      <section className="rounded-2xl border border-dashed border-border/60 bg-card/60 p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Sparkles className="h-4 w-4 text-primary" />
          Coming soon
        </div>
        <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
          <li className="rounded-lg border border-border/50 bg-background/50 p-2">
            Used symbols description in exports
          </li>
          <li className="rounded-lg border border-border/50 bg-background/50 p-2">
            Replace colors with symbols (B&amp;W printing)
          </li>
          <li className="rounded-lg border border-border/50 bg-background/50 p-2">
            Grading options
          </li>
        </ul>
      </section>
    </aside>
  );
}
