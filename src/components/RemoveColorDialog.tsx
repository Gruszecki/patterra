import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { NO_STITCH } from "@/lib/palette";

type Strings = {
  title: string;
  desc: (n: number) => string;
  pick: string;
  newColor: string;
  keep: string;
  cancel: string;
  apply: string;
};

const STRINGS: Record<string, Strings> = {
  en: {
    title: "This color is used in your pattern",
    desc: (n) => `${n} stitches use this color. Repaint them with another color?`,
    pick: "Choose a color from the palette",
    newColor: "or pick a new color",
    keep: "Remove, keep stitches",
    cancel: "Cancel",
    apply: "Repaint and remove",
  },
  pl: {
    title: "Ten kolor jest użyty we wzorze",
    desc: (n) => `Liczba oczek w tym kolorze: ${n}. Przemalować je na inny kolor?`,
    pick: "Wybierz kolor z palety",
    newColor: "lub wybierz nowy kolor",
    keep: "Usuń, zostaw oczka",
    cancel: "Anuluj",
    apply: "Przemaluj i usuń",
  },
  de: {
    title: "Diese Farbe wird im Muster verwendet",
    desc: (n) => `${n} Maschen haben diese Farbe. Mit einer anderen Farbe übermalen?`,
    pick: "Farbe aus der Palette wählen",
    newColor: "oder neue Farbe wählen",
    keep: "Entfernen, Maschen behalten",
    cancel: "Abbrechen",
    apply: "Übermalen und entfernen",
  },
  es: {
    title: "Este color se usa en tu patrón",
    desc: (n) => `${n} puntos usan este color. ¿Repintarlos con otro color?`,
    pick: "Elige un color de la paleta",
    newColor: "o elige un color nuevo",
    keep: "Quitar, conservar puntos",
    cancel: "Cancelar",
    apply: "Repintar y quitar",
  },
  tr: {
    title: "Bu renk deseninizde kullanılıyor",
    desc: (n) => `${n} ilmek bu rengi kullanıyor. Başka bir renkle boyansın mı?`,
    pick: "Paletten bir renk seçin",
    newColor: "veya yeni bir renk seçin",
    keep: "Kaldır, ilmekleri koru",
    cancel: "İptal",
    apply: "Boya ve kaldır",
  },
};

const UNUSED: Record<string, { title: string; desc: string; remove: string }> = {
  en: { title: "Remove this color?", desc: "This color isn't used in your pattern. Remove it from the palette?", remove: "Remove color" },
  pl: { title: "Usunąć ten kolor?", desc: "Ten kolor nie jest użyty we wzorze. Usunąć go z palety?", remove: "Usuń kolor" },
  de: { title: "Diese Farbe entfernen?", desc: "Diese Farbe wird im Muster nicht verwendet. Aus der Palette entfernen?", remove: "Farbe entfernen" },
  es: { title: "¿Quitar este color?", desc: "Este color no se usa en tu patrón. ¿Quitarlo de la paleta?", remove: "Quitar color" },
  tr: { title: "Bu renk kaldırılsın mı?", desc: "Bu renk deseninizde kullanılmıyor. Paletten kaldırılsın mı?", remove: "Rengi kaldır" },
};

interface Props {
  color: string | null;
  count: number;
  palette: string[];
  onCancel: () => void;
  onKeep: () => void;
  onReplace: (hex: string) => void;
}

export function RemoveColorDialog({ color, count, palette, onCancel, onKeep, onReplace }: Props) {
  const { lang } = useI18n();
  const s = STRINGS[lang] ?? STRINGS.en;
  const unused = UNUSED[lang] ?? UNUSED.en;
  const options = palette.filter((c) => color && c.toLowerCase() !== color.toLowerCase());
  const [target, setTarget] = useState<string>("");
  useEffect(() => {
    setTarget(options.find((c) => c.toLowerCase() !== NO_STITCH.toLowerCase()) ?? options[0] ?? "#ffffff");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color]);

  return (
    <Dialog open={!!color} onOpenChange={(o) => !o && onCancel()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {color && <span className="h-5 w-5 rounded border border-border" style={{ background: color }} />}
            {count > 0 ? s.title : unused.title}
          </DialogTitle>
          <DialogDescription>{count > 0 ? s.desc(count) : unused.desc}</DialogDescription>
        </DialogHeader>
        {count > 0 && <div className="space-y-3">
          <p className="text-sm font-medium">{s.pick}</p>
          <div className="flex flex-wrap gap-2">
            {options.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setTarget(c)}
                aria-label={c}
                aria-pressed={target.toLowerCase() === c.toLowerCase()}
                className={`h-8 w-8 rounded-md border-2 ${target.toLowerCase() === c.toLowerCase() ? "border-primary ring-2 ring-primary/40" : "border-border"}`}
                style={{ background: c }}
              />
            ))}
          </div>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="color"
              value={/^#[0-9a-f]{6}$/i.test(target) ? target : "#ffffff"}
              onChange={(e) => setTarget(e.target.value)}
              className="h-8 w-12 cursor-pointer rounded border border-border bg-transparent"
            />
            {s.newColor}
          </label>
        </div>}
        <DialogFooter className="flex flex-col gap-2 sm:flex-col sm:space-x-0">
          {count > 0 && <Button className="w-full" onClick={() => target && onReplace(target)}>{s.apply}</Button>}
          <Button className="w-full" variant={count > 0 ? "outline" : "destructive"} onClick={onKeep}>{count > 0 ? s.keep : unused.remove}</Button>
          <Button className="w-full" variant="ghost" onClick={onCancel}>{s.cancel}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
