import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { formatGauge, formatLengthPair, useUnits } from "@/lib/units";
import { kindPieces, templatePieceCm, type GarmentTemplate, type PieceId } from "@/lib/garment-templates";
import { templateStrings } from "@/lib/garment-templates-i18n";

export function TemplateBar({
  template,
  onSelectPiece,
  onChangeGauge,
}: {
  template: GarmentTemplate;
  onSelectPiece: (p: PieceId) => void;
  onChangeGauge: () => void;
}) {
  const { lang } = useI18n();
  const s = templateStrings(lang);
  const { units } = useUnits();
  const cm = templatePieceCm(template.kind, template.size, template.active, template.construction ?? "set-in");
  const piece = template.pieces[template.active];
  return (
    <div className="flex min-w-0 items-center gap-1 border-r border-border/60 pr-1 text-xs">
      <span className="sr-only">{s.piece}</span>
      <div role="tablist" aria-label={s.piece} className="flex gap-1">
        {kindPieces(template.kind).map((p) => (
          <Button
            key={p}
            role="tab"
            aria-selected={p === template.active}
            size="sm"
            variant={p === template.active ? "default" : "ghost"}
            className="h-7 rounded-md px-2 text-xs"
            onClick={() => onSelectPiece(p)}
          >
            {s.pieces[p] ?? p}
          </Button>
        ))}
      </div>
      <span className="sr-only">
        {s.madeFor(template.size, formatGauge(template.stitchGauge, template.rowGauge, units))} · {piece.cols}×{piece.rows} · {formatLengthPair(cm.width, cm.height, units)}
      </span>
      <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={onChangeGauge} aria-label={s.changeGauge} title={`${s.changeGauge} · ${s.madeFor(template.size, formatGauge(template.stitchGauge, template.rowGauge, units))} · ${piece.cols}×${piece.rows} · ${formatLengthPair(cm.width, cm.height, units)}`}>
        <SlidersHorizontal className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
