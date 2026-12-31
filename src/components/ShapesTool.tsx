import { Circle, RectangleHorizontal } from "lucide-react";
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
  return <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <button type="button" disabled={disabled} aria-label={text.shapes} aria-pressed={active} aria-keyshortcuts="U"
        data-shape-kind={chosen} title={disabled ? `${text.shapes} — ${t.tools.colorOnlyHint}` : `${text.shapes} (${chosen === "circle" ? text.circle : text.rectangle}) — U`}
        className={`group relative flex shrink-0 flex-col items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${mobile ? "h-10 w-10 gap-0.5" : "aspect-square gap-1.5 p-2 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-cozy)]"} ${active ? "border-primary/60 bg-primary/15 text-primary" : "border-border/60 bg-card/60 text-muted-foreground hover:border-primary/40 hover:bg-card"}`}>
        {!mobile && <span className="absolute right-2 top-2 text-[8px] font-semibold text-muted-foreground">U</span>}
        {mobile ? <svg data-testid="mobile-shapes-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
          <path d="M14 4H5a1 1 0 0 0-1 1v13" />
          <path d="M18 8a7.07 7.07 0 0 1-10 10" />
          <path d="M3 21 21 3" />
        </svg> : <Icon className="h-4 w-4" />}
        {!mobile && <span className="text-[10px] font-medium">{text.shapes}</span>}
        {!mobile && <svg data-shapes-indicator aria-hidden="true" viewBox="0 0 8 8" className="absolute bottom-1 right-1 h-1.5 w-1.5 fill-current"><path d="M1 7h6V1z" /></svg>}
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent side={mobile ? "top" : "right"} align="start" collisionPadding={8} aria-label={text.shapes}>
      <DropdownMenuRadioGroup value={chosen} onValueChange={value => { if (value === "rectangle" || value === "circle") onChoose(value); }}>
        <DropdownMenuRadioItem value="rectangle" className="gap-2.5"><RectangleHorizontal className="h-4 w-4 shrink-0" />{text.rectangle}</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="circle" className="gap-2.5"><Circle className="h-4 w-4 shrink-0" />{text.circle}</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>;
}
