import { useEffect, useRef } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const inputRef = useRef<HTMLInputElement>(null);
  const disabled = palette.length >= PALETTE_MAX;

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    // Native change commits the choice; React onChange also fires for live input previews.
    const commit = () => addAndSelectColor(input.value, palette, onAdd, onSelect);
    input.addEventListener("change", commit);
    return () => input.removeEventListener("change", commit);
  }, [palette, onAdd, onSelect]);

  function openPicker() {
    const input = inputRef.current;
    if (!input || disabled) return;
    input.value = normalizeHex(selected) ?? "#000000";
    try {
      if (typeof input.showPicker === "function") input.showPicker();
      else input.click();
    } catch {
      input.click();
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t.palette.add}
        title={disabled ? t.palette.maxColorsTitle(PALETTE_MAX) : t.palette.pickNewColor}
        disabled={disabled}
        onClick={openPicker}
        className="h-8 w-8 shrink-0 rounded-full border border-dashed border-border bg-card/40 text-muted-foreground"
      >
        <Plus className="h-4 w-4" />
      </Button>
      <input ref={inputRef} type="color" defaultValue={normalizeHex(selected) ?? "#000000"} disabled={disabled} tabIndex={-1} aria-label={t.palette.pickNewColor} className="sr-only" />
    </>
  );
}