import { useState } from "react";
import { Ban, Plus, Type, X } from "lucide-react";
import {
  getSymbol,
  EMPTY_SYMBOL_ID,
  CUSTOM_SYMBOL_ID,
  CUSTOM_SYMBOL_MAX_LEN,
  SYMBOL_LIBRARY,
  isCustomSymbol,
  customSymbolText,
  makeCustomSymbol,
  type StitchSymbol,
} from "@/lib/symbols";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useI18n } from "@/hooks/use-i18n";

interface Props {
  selected: string;
  onSelect: (id: string) => void;
  activeSymbols: StitchSymbol[];
  onAddSymbol: (id: string) => void;
  onRemoveSymbol: (id: string) => void;
}

export function SymbolPalette({
  selected,
  onSelect,
  activeSymbols,
  onAddSymbol,
  onRemoveSymbol,
}: Props) {
  const { t } = useI18n();
  const [libraryOpen, setLibraryOpen] = useState(false);
  const isCustomActive = selected === CUSTOM_SYMBOL_ID || isCustomSymbol(selected);
  const customText = isCustomSymbol(selected) ? customSymbolText(selected) : "";
  const current = getSymbol(selected);

  const handleCustomTileClick = () => {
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

  const activeIds = new Set(activeSymbols.map((s) => s.id));
  // Built-in symbols (id "empty" + the seeded ones) are not removable.
  const REMOVABLE_NEVER = new Set([EMPTY_SYMBOL_ID]);

  const groupLabel = (id: string) => {
    const map = t.symbols.libraryGroups as Record<string, string>;
    return map[id] ?? id;
  };

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {isCustomActive ? (customText || t.symbols.customLabel) : (current?.label ?? "—")}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {activeSymbols.map((s) => {
          const isSelected = s.id === selected;
          const isEmpty = s.id === EMPTY_SYMBOL_ID;
          const canRemove = !REMOVABLE_NEVER.has(s.id);
          return (
            <div key={s.id} className="relative">
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                aria-pressed={isSelected}
                title={`${s.name} (${s.label})`}
                className={`group flex w-full flex-col items-center justify-center gap-1 rounded-xl border bg-card/70 p-2 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-cozy)] ${
                  isSelected
                    ? "border-primary/60 bg-primary/10 text-primary"
                    : "border-border/60 text-card-foreground hover:border-primary/40"
                }`}
              >
                {isEmpty ? (
                  <Ban className="h-5 w-5 opacity-70" />
                ) : s.glyph.length > 1 ? (
                  <span className="font-mono text-sm font-bold leading-none">{s.glyph}</span>
                ) : (
                  <span className="font-mono text-2xl leading-none">{s.glyph}</span>
                )}
                <span className="text-[10px] font-medium">{s.label}</span>
              </button>
              {canRemove && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveSymbol(s.id);
                  }}
                  title={t.symbols.removeTitle(s.name)}
                  aria-label={t.symbols.removeTitle(s.name)}
                  className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground opacity-0 shadow-sm transition-opacity hover:bg-destructive hover:text-destructive-foreground group-hover:opacity-100 focus:opacity-100 focus-visible:opacity-100"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              )}
            </div>
          );
        })}

        {/* Add tile — opens library popover. Sits before custom tile. */}
        <Popover open={libraryOpen} onOpenChange={setLibraryOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              title={t.symbols.addTitle}
              aria-label={t.symbols.addTitle}
              className="group flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border/60 bg-card/40 p-2 text-muted-foreground shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary hover:shadow-[var(--shadow-cozy)]"
            >
              <Plus className="h-5 w-5" />
              <span className="text-[10px] font-medium">{t.symbols.addLabel}</span>
            </button>
          </PopoverTrigger>
          <PopoverContent
            side="right"
            align="start"
            className="w-80 max-h-[70vh] overflow-y-auto p-3"
          >
            <div className="mb-2">
              <h3 className="font-display text-sm font-semibold">
                {t.symbols.libraryTitle}
              </h3>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {t.symbols.librarySubtitle}
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {SYMBOL_LIBRARY.map((group) => (
                <div key={group.id}>
                  <h4 className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {groupLabel(group.id)}
                  </h4>
                  <div className="grid grid-cols-4 gap-1.5">
                    {group.symbols.map((sym) => {
                      const added = activeIds.has(sym.id);
                      return (
                        <button
                          key={sym.id}
                          type="button"
                          disabled={added}
                          onClick={() => {
                            onAddSymbol(sym.id);
                            setLibraryOpen(false);
                          }}
                          title={
                            added
                              ? `${sym.name} — ${t.symbols.alreadyAdded}`
                              : sym.name
                          }
                          className={`flex aspect-square flex-col items-center justify-center gap-0.5 rounded-lg border p-1 text-card-foreground transition-all ${
                            added
                              ? "cursor-not-allowed border-border/40 bg-muted/40 opacity-50"
                              : "border-border/60 bg-card/70 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5"
                          }`}
                        >
                          {sym.glyph.length > 1 ? (
                            <span className="font-mono text-[11px] font-bold leading-none">
                              {sym.glyph}
                            </span>
                          ) : (
                            <span className="font-mono text-xl leading-none">
                              {sym.glyph}
                            </span>
                          )}
                          <span className="text-[9px] font-medium leading-tight">
                            {sym.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>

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
