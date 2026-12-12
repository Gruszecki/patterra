import { useState } from "react";
import { Ban, Check, Type } from "lucide-react";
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
import { SPANNING_SYMBOL_DRAWERS, SYMBOL_PATHS, isSpanningDraw, isFilledSymbol } from "@/lib/symbol-paths";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Popover,
  PopoverAnchor,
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
  // The mobile entry point uses a centred modal; desktop stays anchored to the sidebar.
  popoverSide?: "right" | "top";
}

// Render the glyph at a size that fits a tile uniformly. Multi-character
// stitch notations (e.g. "C4F", "kfb") shrink so they don't get squeezed.
function GlyphDisplay({
  glyph,
  draw,
  size = "lg",
}: {
  glyph: string;
  draw?: string;
  size?: "lg" | "sm";
}) {
  if (draw && isSpanningDraw(draw)) {
    // Render a 2-cell-wide cable preview so the crossover is visible.
    const h = size === "sm" ? 18 : 24;
    const w = h * 2;
    const segs = SPANNING_SYMBOL_DRAWERS[draw](2);
    const sw = size === "sm" ? 1.6 : 2;
    return (
      <svg
        width={w}
        height={h}
        viewBox={`0 0 2 1`}
        aria-hidden="true"
        style={{ overflow: "visible", margin: 4, maxWidth: "calc(100% - 8px)" }}
      >
        {segs.map((s, i) => (
          <line
            key={i}
            x1={s.x1}
            y1={s.y1}
            x2={s.x2}
            y2={s.y2}
            stroke="currentColor"
            strokeWidth={(sw / h) * 1}
            strokeLinecap="round"
          />
        ))}
      </svg>
    );
  }
  if (draw && SYMBOL_PATHS[draw]) {
    const px = size === "sm" ? 22 : 28;
    const segs = SYMBOL_PATHS[draw];
    const sw = size === "sm" ? 1.6 : 2;
    const filled = isFilledSymbol(draw);
    return (
      <svg width={px} height={px} viewBox="0 0 100 100" aria-hidden="true">
        {filled ? (
          <polygon
            points={segs.map((s) => `${s.x1 * 100},${s.y1 * 100}`).join(" ")}
            fill="currentColor"
          />
        ) : (
          segs.map((s, i) => (
            <line
              key={i}
              x1={s.x1 * 100}
              y1={s.y1 * 100}
              x2={s.x2 * 100}
              y2={s.y2 * 100}
              stroke="currentColor"
              strokeWidth={sw * (100 / px)}
              strokeLinecap="butt"
            />
          ))
        )}
      </svg>
    );
  }
  const len = glyph.length;
  if (size === "sm") {
    if (len <= 1) return <span className="font-mono text-xl leading-none">{glyph}</span>;
    if (len === 2) return <span className="font-mono text-sm font-bold leading-none">{glyph}</span>;
    return <span className="font-mono text-[11px] font-bold leading-none">{glyph}</span>;
  }
  if (len <= 1) return <span className="font-mono text-2xl leading-none">{glyph}</span>;
  if (len === 2) return <span className="font-mono text-base font-bold leading-none">{glyph}</span>;
  return <span className="font-mono text-xs font-bold leading-none">{glyph}</span>;
}

export function SymbolPalette({
  selected,
  onSelect,
  activeSymbols,
  onAddSymbol,
  onRemoveSymbol,
  popoverSide = "right",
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
  // Built-in symbols (id "empty") are never removable from the library toggler.
  const REMOVABLE_NEVER = new Set([EMPTY_SYMBOL_ID]);

  const groupLabel = (id: string) => {
    const map = t.symbols.libraryGroups as Record<string, string>;
    return map[id] ?? id;
  };

  // Uniform tile classes — fixed height so text-glyph tiles aren't squeezed.
  const tileBase =
    "group flex h-16 w-full flex-col items-center justify-center gap-1 rounded-xl border bg-card/70 px-1.5 py-1.5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-cozy)] overflow-hidden";

  const mobileLibrary = popoverSide === "top";
  const libraryGroups = (
            <div className="flex flex-col gap-3">
              {SYMBOL_LIBRARY.map((group) => (
                <div key={group.id}>
                  <h4 className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {groupLabel(group.id)}
                  </h4>
                  <div className="grid grid-cols-4 gap-1.5">
                    {group.symbols.map((sym) => {
                      const added = activeIds.has(sym.id);
                      const locked = added && REMOVABLE_NEVER.has(sym.id);
                      const handleClick = () => {
                        if (locked) return;
                        if (added) onRemoveSymbol(sym.id);
                        else onAddSymbol(sym.id);
                      };
                      return (
                        <button
                          key={sym.id}
                          type="button"
                          disabled={locked}
                          onClick={handleClick}
                          title={
                            added
                              ? t.symbols.removeTitle(sym.name)
                              : sym.name
                          }
                          className={`relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-lg border px-1.5 py-1.5 text-card-foreground transition-all overflow-hidden ${
                            added
                              ? "border-primary/60 bg-primary/10 text-primary"
                              : "border-border/60 bg-card/70 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5"
                          } ${locked ? "cursor-not-allowed opacity-60" : ""}`}
                        >
                          {added && (
                            <Check className="absolute right-0.5 top-0.5 h-2.5 w-2.5 text-primary" />
                          )}
                          <GlyphDisplay glyph={sym.glyph} draw={sym.draw} size="sm" />
                          <span className="max-w-full truncate text-[9px] font-medium leading-tight">
                            {sym.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
  );

  return (
    <div className="mx-[0px] my-[4px] py-[0px] px-[4px]">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {isCustomActive ? (customText || t.symbols.customLabel) : (current?.label ?? "—")}
        </span>
      </div>

      <Popover open={!mobileLibrary && libraryOpen} onOpenChange={setLibraryOpen}>
        <PopoverAnchor asChild>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {activeSymbols.map((s) => {
              const isSelected = s.id === selected;
              const isEmpty = s.id === EMPTY_SYMBOL_ID;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelect(s.id)}
                  aria-pressed={isSelected}
                  title={`${s.name} (${s.label})`}
                  className={`${tileBase} ${
                    isSelected
                      ? "border-primary/60 bg-primary/10 text-primary"
                      : "border-border/60 text-card-foreground hover:border-primary/40"
                  }`}
                >
                  {isEmpty ? (
                    <Ban className="h-5 w-5 opacity-70" />
                  ) : (
                    <GlyphDisplay glyph={s.glyph} draw={s.draw} />
                  )}
                  <span className="max-w-full truncate text-[10px] font-medium">{s.label}</span>
                </button>
              );
            })}

            {/* Custom symbol tile — comes before the Add/Remove tile. */}
            <button
              type="button"
              onClick={handleCustomTileClick}
              aria-pressed={isCustomActive}
              title={t.symbols.customTileTitle}
              className={`${tileBase} ${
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

            {/* Add/Remove tile — always last. Opens library popover with toggle behavior. */}
            {mobileLibrary ? (
              <Button
                type="button"
                variant="ghost"
                title={t.symbols.addTitle}
                aria-label={t.symbols.addTitle}
                onClick={() => setLibraryOpen(true)}
                className={`${tileBase} h-16 whitespace-normal border-dashed border-border/60 bg-card/40 text-muted-foreground hover:border-primary/40 hover:text-primary`}
              >
                <span className="font-mono text-base font-bold leading-none">+/−</span>
                <span className="text-[10px] font-medium">{t.symbols.addLabel}</span>
              </Button>
            ) : (
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  title={t.symbols.addTitle}
                  aria-label={t.symbols.addTitle}
                  className={`${tileBase} h-16 whitespace-normal border-dashed border-border/60 bg-card/40 text-muted-foreground hover:border-primary/40 hover:text-primary`}
                >
                  <span className="font-mono text-base font-bold leading-none">+/−</span>
                  <span className="text-[10px] font-medium">{t.symbols.addLabel}</span>
                </Button>
              </PopoverTrigger>
            )}
          </div>
        </PopoverAnchor>
        <PopoverContent
          side={popoverSide}
          align={popoverSide === "top" ? "center" : "start"}
          sideOffset={8}
          collisionPadding={12}
          // Anchor to the fixed palette grid, not the moving Add/Remove tile,
          // so the library window doesn't shift as toggles change the tile order.
          className="w-80 max-w-[calc(100vw-24px)] max-h-[var(--radix-popover-content-available-height)] overflow-y-auto p-3 [scrollbar-gutter:stable]"
        >
            <div className="mb-2">
              <h3 className="font-display text-sm font-semibold">
                {t.symbols.libraryTitle}
              </h3>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {t.symbols.librarySubtitle}
              </p>
            </div>
            {libraryGroups}
        </PopoverContent>
      </Popover>
      {mobileLibrary && (
        <Dialog open={libraryOpen} onOpenChange={setLibraryOpen}>
          <DialogContent className="flex w-[calc(100vw-24px)] max-w-sm max-h-[80vh] supports-[height:100dvh]:max-h-[80dvh] flex-col gap-3 overflow-hidden rounded-lg p-4">
            <div className="shrink-0 pr-8">
              <DialogTitle className="font-display text-sm">{t.symbols.libraryTitle}</DialogTitle>
              <DialogDescription className="mt-1 text-[11px]">{t.symbols.librarySubtitle}</DialogDescription>
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain touch-pan-y cozy-scrollbar pr-1">
              {libraryGroups}
            </div>
          </DialogContent>
        </Dialog>
      )}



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
