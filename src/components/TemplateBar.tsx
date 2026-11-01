import { useEffect, useState } from "react";
import { X, SlidersHorizontal } from "lucide-react";
import { TEMPLATE_IMAGES } from "@/lib/template-images";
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

const START_KEY = "patterra-templates-intro-v4";

export function TemplateStartCard({ onOpen }: { onOpen: () => void }) {
  const { lang } = useI18n();
  const s = templateStrings(lang);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    try {
      setVisible(window.localStorage.getItem(START_KEY) !== "true");
    } catch {
      setVisible(true);
    }
  }, []);
  if (!visible) return null;
  const dismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(START_KEY, "true");
    } catch {
      /* ignore */
    }
  };
  return (
    <div className="pointer-events-auto absolute left-1/2 top-3 z-20 w-[min(26rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-2xl border border-border/60 bg-card/95 p-4 shadow-[var(--shadow-cozy)] backdrop-blur">
      <Button variant="ghost" size="icon" onClick={dismiss} aria-label={s.dismiss} className="absolute right-2 top-2 h-7 w-7 rounded-full">
        <X className="h-4 w-4" />
      </Button>
      <div className="flex gap-3 pr-6">
        <img src={TEMPLATE_IMAGES.slipover} alt="" aria-hidden loading="lazy" width={1046} height={1046} className="mt-0.5 h-12 w-12 shrink-0 rounded-xl border border-border/60 bg-template-matte object-contain object-center" />
        <div>
          <p className="font-medium text-foreground">{s.startTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{s.startBody}</p>
          <Button size="sm" className="mt-3 rounded-full" onClick={() => { dismiss(); onOpen(); }}>
            {s.startCta}
          </Button>
        </div>
      </div>
    </div>
  );
}
