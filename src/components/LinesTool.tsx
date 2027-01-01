import { ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@/components/ui/dropdown-menu";
import { useI18n } from "@/hooks/use-i18n";
import type { LineKind } from "@/lib/tools";

interface Props {
  chosen: LineKind;
  active: boolean;
  disabled?: boolean;
  mobile?: boolean;
  onChoose: (kind: LineKind) => void;
}

// Custom icons drawing an actual solid/dashed diagonal line.
const SolidLineIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
    strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <line x1="4" y1="20" x2="20" y2="4" />
  </svg>
);

const DashedLineIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
    strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 3" className={className} aria-hidden="true">
    <line x1="4" y1="20" x2="20" y2="4" />
  </svg>
);

export function LinesTool({ chosen, active, disabled = false, mobile = false, onChoose }: Props) {
  const { t } = useI18n();
  const label = t.tools.lines;
  const line = t.tools.guidelineSolid;
  const dashed = t.tools.guidelineDashed;
  const Icon = chosen === "guideline-dashed" ? DashedLineIcon : SolidLineIcon;
  const title = disabled ? `${label} — ${t.tools.colorOnlyHint}` : `${label} (${chosen === "guideline-dashed" ? dashed : line}) — L`;
  const tileColors = active ? "border-primary/60 bg-primary/15 text-primary" : "border-border/60 bg-card/60 text-muted-foreground hover:border-primary/40 hover:bg-card";
  return <DropdownMenu>
    {mobile ? <DropdownMenuTrigger asChild>
      <button type="button" disabled={disabled} aria-label={label} aria-pressed={active} aria-keyshortcuts="L" data-line-kind={chosen} title={title}
        className={`group relative flex h-10 w-10 shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${tileColors}`}>
        <svg data-testid="mobile-lines-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
          <path d="M4 13 13 4" />
          <path d="M11 20 20 11" strokeDasharray="3.5 3" />
        </svg>
      </button>
    </DropdownMenuTrigger> : <div data-testid="desktop-lines-tile" className={`group relative flex aspect-square min-w-0 flex-col overflow-hidden rounded-lg border shadow-[var(--shadow-soft)] transition-colors hover:shadow-[var(--shadow-cozy)] ${tileColors} ${disabled ? "opacity-40" : ""}`}>
      <button type="button" disabled={disabled} aria-label={label} aria-pressed={active} aria-keyshortcuts="L" data-line-kind={chosen} title={title}
        onClick={() => onChoose(chosen)}
        className="flex min-h-0 flex-1 transition-colors hover:bg-primary/5 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed">
        <span className={`absolute right-2 top-2 text-[8px] font-semibold leading-none ${active ? "text-primary/70" : "text-muted-foreground/60"}`}>L</span>
        <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5">
          <Icon className="h-4 w-4" aria-hidden="true" />
          <span className="text-[10px] font-medium">{label}</span>
        </span>
      </button>
      <DropdownMenuTrigger asChild>
        <button type="button" disabled={disabled} aria-label={`${label}: ${line} / ${dashed}`} title={`${line} / ${dashed}`}
          className="relative flex h-4 shrink-0 items-center justify-center border-t border-dashed border-border/60 transition-colors hover:bg-primary/10 data-[state=open]:bg-primary/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed">
          <ChevronDown className="h-3 w-3" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
    </div>}
    <DropdownMenuContent side={mobile ? "top" : "right"} align="start" collisionPadding={8} aria-label={label}>
      <DropdownMenuRadioGroup value={chosen} onValueChange={value => { if (value === "guideline-solid" || value === "guideline-dashed") onChoose(value); }}>
        <DropdownMenuRadioItem value="guideline-solid" className="gap-2.5"><SolidLineIcon className="h-4 w-4 shrink-0" />{line}</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="guideline-dashed" className="gap-2.5"><DashedLineIcon className="h-4 w-4 shrink-0" />{dashed}</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>;
}
