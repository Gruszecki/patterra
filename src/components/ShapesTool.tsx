import { ChevronDown, Circle, RectangleHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@/components/ui/dropdown-menu";
import { useI18n } from "@/hooks/use-i18n";
import { shapeLabels, type ShapeKind } from "@/lib/rectangle";

interface Props {
  chosen: ShapeKind;
  active: boolean;
  disabled: boolean;
  mobile?: boolean;
  onChoose: (shape: ShapeKind) => void;
}
export function ShapesTool({ chosen, active, disabled, mobile = false, onChoose }: Props) {
  const { lang, t } = useI18n();
  const text = shapeLabels(lang);
  const Icon = chosen === "circle" ? Circle : RectangleHorizontal;
  const title = disabled ? `${text.shapes} — ${t.tools.colorOnlyHint}` : `${text.shapes} (${chosen === "circle" ? text.circle : text.rectangle}) — U`;
  const tileColors = active ? "border-primary/60 bg-primary/15 text-primary" : "border-border/60 bg-card/60 text-muted-foreground hover:border-primary/40 hover:bg-card";
  return <DropdownMenu>
    {mobile ? <DropdownMenuTrigger asChild>
      <button type="button" disabled={disabled} aria-label={text.shapes} aria-pressed={active} aria-keyshortcuts="U" data-shape-kind={chosen} title={title}
        className={`group relative flex h-10 w-10 shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${tileColors}`}>
        <svg data-testid="mobile-shapes-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
          <path d="M14 4H5a1 1 0 0 0-1 1v13" />
          <path d="M18 8a7.07 7.07 0 0 1-10 10" />
          <path d="M3 21 21 3" />
        </svg>
      </button>
    </DropdownMenuTrigger> : <div data-testid="desktop-shapes-tile" className={`group relative flex aspect-square min-w-0 flex-col overflow-hidden rounded-lg border shadow-[var(--shadow-soft)] transition-colors hover:shadow-[var(--shadow-cozy)] ${tileColors} ${disabled ? "opacity-40" : ""}`}>
      <button type="button" disabled={disabled} aria-label={text.shapes} aria-pressed={active} aria-keyshortcuts="U" data-shape-kind={chosen} title={title}
        onClick={() => onChoose(chosen)}
        className="flex min-h-0 flex-1 transition-colors hover:bg-primary/5 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed">
        <span className={`absolute right-2 top-2 text-[8px] font-semibold leading-none ${active ? "text-primary/70" : "text-muted-foreground/60"}`}>U</span>
        <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5">
          <Icon className="h-4 w-4" aria-hidden="true" />
          <span className="text-[10px] font-medium">{text.shapes}</span>
        </span>
      </button>
      <DropdownMenuTrigger asChild>
        <button type="button" disabled={disabled} aria-label={`${text.shapes}: ${text.rectangle} / ${text.circle}`} title={`${text.rectangle} / ${text.circle}`}
          className="relative flex h-4 shrink-0 items-center justify-center border-t border-dashed border-border/60 transition-colors hover:bg-primary/10 data-[state=open]:bg-primary/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed">
          <ChevronDown className="h-3 w-3" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
    </div>}
    <DropdownMenuContent side={mobile ? "top" : "right"} align="start" collisionPadding={8} aria-label={text.shapes}>
      <DropdownMenuRadioGroup value={chosen} onValueChange={value => { if (value === "rectangle" || value === "circle") onChoose(value); }}>
        <DropdownMenuRadioItem value="rectangle" className="gap-2.5"><RectangleHorizontal className="h-4 w-4 shrink-0" />{text.rectangle}</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="circle" className="gap-2.5"><Circle className="h-4 w-4 shrink-0" />{text.circle}</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>;
}
