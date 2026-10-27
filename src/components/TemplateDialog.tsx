import { useEffect, useState } from "react";
import { Shirt } from "lucide-react";
import sweaterImg from "@/assets/sweater-template.jpg";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/hooks/use-i18n";
import { formatLength, formatLengthPair, gauge10cmToInch, gaugeInchTo10cm, round2, useUnits } from "@/lib/units";
import { PIECE_IDS, SWEATER_SIZES, getSize, pieceCounts, pieceSizeCm, type SweaterSizeId } from "@/lib/garment-templates";
import { templateStrings } from "@/lib/garment-templates-i18n";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: { size: SweaterSizeId; stitchGauge: number; rowGauge: number };
  /** Shown when creating would replace existing painted pieces. */
  replacing?: boolean;
  onCreate: (size: SweaterSizeId, stitchGauge: number, rowGauge: number) => void;
}

export function TemplateDialog({ open, onOpenChange, initial, replacing, onCreate }: Props) {
  const { lang } = useI18n();
  const s = templateStrings(lang);
  const { units, isIn } = useUnits();
  const [size, setSize] = useState<SweaterSizeId>("M");
  const [sg, setSg] = useState(22);
  const [rg, setRg] = useState(30);
  const [sgText, setSgText] = useState("22");
  const [rgText, setRgText] = useState("30");

  useEffect(() => {
    if (!open) return;
    const st = initial?.stitchGauge ?? 22;
    const rw = initial?.rowGauge ?? 30;
    setSize(initial?.size ?? "M");
    setSg(st);
    setRg(rw);
    setSgText(String(round2(isIn ? gauge10cmToInch(st) : st)));
    setRgText(String(round2(isIn ? gauge10cmToInch(rw) : rw)));
  }, [open, initial, isIn]);

  const commitGauge = (text: string, set: (n: number) => void) => {
    const n = parseFloat(text.replace(",", "."));
    if (!Number.isFinite(n) || n <= 0) return;
    const per10 = isIn ? gaugeInchTo10cm(n) : n;
    if (per10 < 5 || per10 > 80) return;
    set(per10);
  };

  const sz = getSize(size);
  const gaugeUnit = isIn ? "/ in" : "/ 10 cm";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-1.5rem)] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shirt className="h-5 w-5 text-primary" />
            {s.title}
          </DialogTitle>
          <DialogDescription>{s.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <img
            src={sweaterImg}
            alt={s.title}
            width={1920}
            height={800}
            loading="lazy"
            className="aspect-[12/5] h-auto max-h-48 w-full rounded-lg border border-border/60 bg-[#f8f3ea] object-contain object-center"
          />
          <div>
            <Label className="mb-2 block">{s.size}</Label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {SWEATER_SIZES.map((x) => (
                <Button
                  key={x.id}
                  type="button"
                  variant={x.id === size ? "default" : "outline"}
                  onClick={() => setSize(x.id)}
                  aria-pressed={x.id === size}
                >
                  {x.id}
                </Button>
              ))}
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-muted/50 p-3 text-sm">
              <div><dt className="text-muted-foreground">{s.chest}</dt><dd className="font-medium">{formatLength(sz.chest, units)}</dd></div>
              <div><dt className="text-muted-foreground">{s.length}</dt><dd className="font-medium">{formatLength(sz.length, units)}</dd></div>
              <div><dt className="text-muted-foreground">{s.sleeve}</dt><dd className="font-medium">{formatLength(sz.sleeve, units)}</dd></div>
            </dl>
          </div>

          <div>
            <Label className="mb-2 block">{s.gauge}</Label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm">
                <span className="text-muted-foreground">{s.stitches} {gaugeUnit}</span>
                <Input inputMode="decimal" value={sgText} onChange={(e) => { setSgText(e.target.value); commitGauge(e.target.value, setSg); }} />
              </label>
              <label className="text-sm">
                <span className="text-muted-foreground">{s.rows} {gaugeUnit}</span>
                <Input inputMode="decimal" value={rgText} onChange={(e) => { setRgText(e.target.value); commitGauge(e.target.value, setRg); }} />
              </label>
            </div>
            <p className="mt-2 rounded-md border border-primary/30 bg-primary/5 p-2 text-sm text-foreground">{s.gaugeNote}</p>
          </div>

          <div>
            <Label className="mb-2 block">{s.summary}</Label>
            <ul className="space-y-1 text-sm">
              {PIECE_IDS.map((p) => {
                const c = pieceCounts(sz, p, sg, rg);
                const cm = pieceSizeCm(sz, p);
                return (
                  <li key={p} className="flex justify-between gap-2">
                    <span className="font-medium">{s.pieces[p]}</span>
                    <span className="text-muted-foreground">
                      {c.cols} × {c.rows} = {formatLengthPair(cm.width, cm.height, units)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {replacing && <p className="text-sm text-destructive">{s.replaceWarning}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>{s.cancel}</Button>
          <Button onClick={() => onCreate(size, round2(sg), round2(rg))}>{replacing ? s.rebuild : s.create}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
