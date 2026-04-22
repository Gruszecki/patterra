import { Ban, Type } from "lucide-react";
import {
  STITCH_SYMBOLS,
  getSymbol,
  EMPTY_SYMBOL_ID,
  CUSTOM_SYMBOL_ID,
  CUSTOM_SYMBOL_MAX_LEN,
  isCustomSymbol,
  customSymbolText,
  makeCustomSymbol,
  type StitchSymbol,
} from "@/lib/symbols";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/hooks/use-i18n";

interface Props {
  selected: string;
  onSelect: (id: string) => void;
}

export function SymbolPalette({ selected, onSelect }: Props) {
  const { t } = useI18n();
  const isCustomActive = selected === CUSTOM_SYMBOL_ID || isCustomSymbol(selected);
  const customText = isCustomSymbol(selected) ? customSymbolText(selected) : "";
  const current = getSymbol(selected);

  const handleCustomTileClick = () => {
    // Preserve text if already custom; otherwise enter "custom" placeholder.
    if (isCustomActive) return;
    onSelect(CUSTOM_SYMBOL_ID);
  };

  const handleTextChange = (raw: string) => {
    const trimmed = raw.slice(0, CUSTOM_SYMBOL_MAX_LEN);
    if (trimmed.length === 0) {
      onSelect(CUSTOM_SYMBOL_ID);
    } else {
      onSelect(makeCustomSymbol(trimmed));
    }
  };

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {isCustomActive ? (customText || t.symbols.customLabel) : (current?.label ?? "—")}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {STITCH_SYMBOLS.map((s: StitchSymbol) => {
          const isSelected = s.id === selected;
          const isEmpty = s.id === EMPTY_SYMBOL_ID;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelect(s.id)}
              aria-pressed={isSelected}
              title={`${s.name} (${s.label})`}
              className={`group flex flex-col items-center justify-center gap-1 rounded-xl border bg-card/70 p-2 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-cozy)] ${
                isSelected
                  ? "border-primary/60 bg-primary/10 text-primary"
                  : "border-border/60 text-card-foreground hover:border-primary/40"
              }`}
            >
              {isEmpty ? (
                <Ban className="h-5 w-5 opacity-70" />
              ) : (
                <span className="font-mono text-2xl leading-none">{s.glyph}</span>
              )}
              <span className="text-[10px] font-medium">{s.label}</span>
            </button>
          );
        })}

        {/* Custom symbol tile — always last. */}
        <button
          type="button"
          onClick={handleCustomTileClick}
          aria-pressed={isCustomActive}
          title={t.symbols.customTileTitle}
          className={`group flex flex-col items-center justify-center gap-1 rounded-xl border bg-card/70 p-2 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-cozy)] ${
            isCustomActive
              ? "border-primary/60 bg-primary/10 text-primary"
              : "border-border/60 text-card-foreground hover:border-primary/40"
          }`}
        >
          {customText ? (
            <span className="font-mono text-lg font-bold leading-none">{customText}</span>
          ) : (
            <Type className="h-5 w-5 opacity-70" />
          )}
          <span className="text-[10px] font-medium">{t.symbols.customLabel}</span>
        </button>
      </div>

      {isCustomActive && (
        <div className="mt-3 rounded-xl border border-border/60 bg-card/60 p-3 shadow-[var(--shadow-soft)]">
          <label
            htmlFor="custom-symbol-text"
            className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
          >
            {t.symbols.customTextLabel(CUSTOM_SYMBOL_MAX_LEN)}
          </label>
          <Input
            id="custom-symbol-text"
            value={customText}
            onChange={(e) => handleTextChange(e.target.value)}
            maxLength={CUSTOM_SYMBOL_MAX_LEN}
            placeholder={t.symbols.customPlaceholder}
            autoComplete="off"
            spellCheck={false}
            className="h-8 font-mono text-sm"
          />
          <p className="mt-2 text-[10px] leading-snug text-muted-foreground">
            {t.symbols.editHint}
          </p>
        </div>
      )}

      <p className="mt-3 text-[10px] leading-snug text-muted-foreground">
        {t.symbols.footer}
      </p>
    </div>
  );
}
