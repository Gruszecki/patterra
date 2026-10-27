import { isNoStitch } from "@/lib/palette";
import { useEffect, useRef, useState } from "react";
import { Maximize, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import { useI18n } from "@/hooks/use-i18n";
import { createKnitEdgeMask, createKnitFuzzLayer, createKnitTile, createPhotoKnitTile, createPurlTile, KNIT_VARIANTS, knitCellColor, knitDimensions, knitHash, knitStitchKind, knitVisibleRange, type KnitEdgeGeometry } from "@/lib/knitted-preview";
import stitchSheet from "@/assets/preview/knit-v-sheet.png.asset.json";

export function KnittedPreview({ config, grid, symbols, outside }: { config: CanvasConfig; grid: (string | null)[][]; symbols?: (string | null)[][]; outside?: boolean[][] | null }) {
  const { t } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [viewport, setViewport] = useState({ width: 1, height: 1 });
  const [view, setView] = useState({ zoom: 1, x: 0, y: 0 });
  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const cacheRef = useRef(new Map<string, HTMLCanvasElement>());
  const [sheet, setSheet] = useState<HTMLImageElement | null>(null);
  const dimensions = knitDimensions(config);
  const fit = Math.min((viewport.width - 64) / dimensions.width, (viewport.height - 64) / dimensions.height);
  const scale = Math.max(0.001, fit) * view.zoom;

  useEffect(() => {
    const img = new Image();
    img.onload = () => setSheet(img);
    img.src = stitchSheet.url;
  }, []);


  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setViewport({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const frame = requestAnimationFrame(() => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2, 4096 / Math.max(viewport.width, viewport.height));
      canvas.width = Math.max(1, Math.round(viewport.width * ratio));
      canvas.height = Math.max(1, Math.round(viewport.height * ratio));
      ctx.scale(ratio, ratio);
      const css = getComputedStyle(canvas);
      const shadow = css.getPropertyValue("--yarn-shadow").trim();
      const highlight = css.getPropertyValue("--yarn-highlight").trim();
      const cellW = dimensions.cellWidth * scale;
      const cellH = dimensions.cellHeight * scale;
      const left = (viewport.width - dimensions.width * scale) / 2 + view.x;
      const top = (viewport.height - dimensions.height * scale) / 2 + view.y;
      const rows = knitVisibleRange(top, viewport.height, cellH, config.rows);
      const cols = knitVisibleRange(left, viewport.width, cellW, config.cols);
      // No clip here: the silhouette mask further down is what bounds the
      // fabric, so its rounded, scalloped outline is not cut back to a hard
      // rectangle. The save/restore pair keeps compositing state tidy.
      ctx.save();
      const detailed = cellH >= 10;
      for (let r = rows.start; r < rows.end; r++) {
        for (let c = cols.start; c < cols.end; c++) {
          if (outside?.[r]?.[c] || isNoStitch(grid[r]?.[c])) continue;
          const color = knitCellColor(grid, r, c, config.backgroundColor);
          const x = left + c * cellW;
          const y = top + r * cellH;
          ctx.fillStyle = color;
          ctx.fillRect(x, y, cellW + 0.5, cellH + 0.5);
          ctx.fillStyle = shadow;
          ctx.globalAlpha = sheet ? 0.42 : 0.18;
          ctx.fillRect(x, y, cellW + 0.5, cellH + 0.5);
          ctx.globalAlpha = 1;
        }
      }
      // Bottom-to-top so each row's V tops tuck under the row above.
      for (let r = rows.end - 1; r >= rows.start; r--) {
        for (let c = cols.start; c < cols.end; c++) {
          if (outside?.[r]?.[c] || isNoStitch(grid[r]?.[c])) continue;
          const color = knitCellColor(grid, r, c, config.backgroundColor);
          const kind = knitStitchKind(symbols, r, c);
          const variant = Math.floor(knitHash(r, c) * KNIT_VARIANTS);
          const photo = kind === "knit" && sheet;
          const key = `${photo ? "photo" : kind}|${color}|${variant}|${detailed ? 1 : 0}`;
          let tile = cacheRef.current.get(key);
          if (!tile) {
            tile = photo
              ? createPhotoKnitTile(sheet, color, variant)
              : kind === "purl"
                ? createPurlTile(color, { shadow, highlight }, variant, detailed)
                : createKnitTile(color, { shadow, highlight }, variant, detailed);
            if (cacheRef.current.size >= 256) cacheRef.current.clear();
            cacheRef.current.set(key, tile);
          }
          if (photo) {
            const w = cellW * 1.15, h = cellH * 1.5;
            ctx.drawImage(tile, left + (c + 0.5) * cellW - w / 2, top + (r + 1) * cellH - h, w, h);
            continue;
          }
          const jitter = (knitHash(r, c, 1) - 0.5) * 0.06;
          const s = 1 + (knitHash(r, c, 2) - 0.5) * 0.05;
          const cx = left + (c + 0.5) * cellW;
          const cy = top + (r + 0.5) * cellH;
          ctx.save();
          ctx.translate(cx, cy);
          if (detailed) ctx.rotate(jitter);
          ctx.globalAlpha = 0.94 + knitHash(r, c, 3) * 0.06;
          if (kind === "purl") ctx.drawImage(tile, (-cellW * 0.62) * s, (-cellH / 2) * s, cellW * 1.24 * s, cellH * s);
          else ctx.drawImage(tile, (-cellW / 2) * s, (-cellH * 0.6) * s, cellW * s, cellH * 1.2 * s);
          ctx.restore();
        }
      }
      ctx.restore();
      // Soften the silhouette: round off outer corners, fade the outline, then
      // let a few fibres poke past it.
      const edge: KnitEdgeGeometry = { rows: config.rows, cols: config.cols, grid, outside, background: config.backgroundColor, cellW, cellH, left, top, width: viewport.width, height: viewport.height };
      ctx.save();
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(createKnitEdgeMask(edge), 0, 0, viewport.width, viewport.height);
      ctx.restore();
      if (detailed) {
        ctx.save();
        ctx.drawImage(createKnitFuzzLayer(edge), 0, 0, viewport.width, viewport.height);
        ctx.restore();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [config, grid, symbols, outside, sheet, viewport, view, scale, dimensions.cellWidth, dimensions.cellHeight, dimensions.width, dimensions.height]);

  const zoomBy = (factor: number) => setView((prev) => ({ ...prev, zoom: Math.min(16, Math.max(0.25, prev.zoom * factor)) }));
  return (
    <section className="flex min-h-0 flex-1 flex-col bg-muted/40" aria-label={t.workspace.preview}>
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border/60 px-4">
        <span className="text-xs text-muted-foreground">{config.cols} × {config.rows}</span>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label={t.workspace.zoomOut} title={t.workspace.zoomOut} onClick={() => zoomBy(1 / 1.25)} disabled={view.zoom <= 0.25}><Minus className="h-4 w-4" /></Button>
          <span className="w-14 text-center font-mono text-xs tabular-nums text-foreground">{Math.round(view.zoom * 100)}%</span>
          <Button variant="ghost" size="icon" aria-label={t.workspace.zoomIn} title={t.workspace.zoomIn} onClick={() => zoomBy(1.25)} disabled={view.zoom >= 16}><Plus className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" aria-label={t.workspace.fitPreview} title={t.workspace.fitPreview} onClick={() => setView({ zoom: 1, x: 0, y: 0 })}><Maximize className="h-4 w-4" /></Button>
        </div>
      </div>
      <div ref={containerRef} className="relative min-h-0 flex-1 overflow-hidden">
        <canvas ref={canvasRef} aria-label={t.workspace.preview} className="absolute inset-0 h-full w-full touch-none cursor-grab active:cursor-grabbing"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          }}
          onPointerMove={(event) => {
            const drag = dragRef.current;
            if (!drag || drag.id !== event.pointerId) return;
            const dx = event.clientX - drag.x; const dy = event.clientY - drag.y;
            dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            setView((prev) => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
          }}
          onPointerUp={() => { dragRef.current = null; }}
          onPointerCancel={() => { dragRef.current = null; }}
          onWheel={(event) => { zoomBy(event.deltaY < 0 ? 1.1 : 1 / 1.1); }}
        />
      </div>
    </section>
  );
}