import { useState } from "react";
import { HexColorPicker } from "react-colorful";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normalizeHex } from "@/hooks/use-palette";
import { useI18n } from "@/hooks/use-i18n";

export function MobileColorEditor({ color, onSave, onClose }: {
  color: string;
  onSave: (hex: string) => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [draft, setDraft] = useState(color);
  const [hexInput, setHexInput] = useState(color);
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent aria-describedby={undefined} className="w-[calc(100vw-2rem)] max-w-sm rounded-xl">
        <DialogHeader><DialogTitle>{t.palette.editColor(color)}</DialogTitle></DialogHeader>
        <form onSubmit={(e) => {
          e.preventDefault();
          const hex = normalizeHex(hexInput);
          if (hex) { onSave(hex); onClose(); }
        }}>
          <div className="[&_.react-colorful]:h-48! [&_.react-colorful]:w-full!">
            <HexColorPicker color={draft} onChange={(hex) => { setDraft(hex); setHexInput(hex); }} />
          </div>
          <div className="mt-4 flex gap-2">
            <Input aria-label="Hex" value={hexInput} onChange={(e) => {
              setHexInput(e.target.value);
              const hex = normalizeHex(e.target.value);
              if (hex) setDraft(hex);
            }} autoComplete="off" spellCheck={false} maxLength={7} className="min-w-0 flex-1 font-mono" />
            <Button type="submit" disabled={!normalizeHex(hexInput)}>{t.palette.saveColor}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}