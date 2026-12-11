import { useState } from "react";
import { Plus, X } from "lucide-react";
import { HexColorPicker } from "react-colorful";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useI18n } from "@/hooks/use-i18n";
import { normalizeHex, PALETTE_MAX } from "@/hooks/use-palette";
import { addAndSelectColor } from "@/lib/instant-color";

interface Props {
  palette: string[];
  selected: string;
  onAdd: (color: string) => boolean;
  onSelect: (color: string) => void;
}

export function InstantColorButton({ palette, selected, onAdd, onSelect }: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState(selected);
  const [hexInput, setHexInput] = useState(selected);
  const disabled = palette.length >= PALETTE_MAX;

  function changeOpen(next: boolean) {
    if (next) {
      const initial = normalizeHex(selected) ?? "#000000";
      setColor(initial);
      setHexInput(initial);
    }
    setOpen(next);
  }

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t.palette.add}
        title={disabled ? t.palette.maxColorsTitle(PALETTE_MAX) : t.palette.pickNewColor}
        disabled={disabled}
        className="h-8 w-8 shrink-0 rounded-full border border-dashed border-border bg-card/40 text-muted-foreground"
      >
        <Plus className="h-4 w-4" />
      </Button>
      </PopoverTrigger>
      <PopoverContent side="top" align="end" sideOffset={12} collisionPadding={12} aria-label={t.palette.pickNewColor} onOpenAutoFocus={(event) => event.preventDefault()} className="w-72 max-w-[calc(100vw-24px)] rounded-lg p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-sm font-semibold">{t.palette.pickNewColor}</span>
          <Button type="button" variant="ghost" size="icon" aria-label={t.palette.done} onClick={() => setOpen(false)} className="h-7 w-7"><X className="h-4 w-4" /></Button>
        </div>
        <form onSubmit={(event) => {
          event.preventDefault();
          const hex = normalizeHex(hexInput);
          if (!hex) return;
          addAndSelectColor(hex, palette, onAdd, onSelect);
          setOpen(false);
        }}>
          <div className="[&_.react-colorful]:h-48! [&_.react-colorful]:w-full! [&_.react-colorful__saturation]:rounded-t-md [&_.react-colorful__last-control]:rounded-b-md">
            <HexColorPicker color={color} onChange={(next) => { setColor(next); setHexInput(next); }} />
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span aria-hidden="true" className="h-9 w-9 shrink-0 rounded-md border border-border" style={{ backgroundColor: color }} />
            <Input aria-label="Hex" value={hexInput} onChange={(event) => {
              const value = event.target.value;
              setHexInput(value);
              const hex = normalizeHex(value);
              if (hex) setColor(hex);
            }} autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={7} className="min-w-0 flex-1 font-mono" />
            <Button type="submit" disabled={!normalizeHex(hexInput)}>{t.palette.add}</Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}