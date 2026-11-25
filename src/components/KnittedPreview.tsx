import { isNoStitch } from "@/lib/palette";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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

  const viewportRef = useRef(viewport);
  viewportRef.current = viewport;
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{ distance: number } | null>(null);
  const zoomAt = (factor: number, px?: number, py?: number) =>
    setView((prev) => {
      const zoom = Math.min(16, Math.max(0.25, prev.zoom * factor));
      const k = zoom / prev.zoom;
      const vp = viewportRef.current;
      const ax = (px ?? vp.width / 2) - vp.width / 2;
      const ay = (py ?? vp.height / 2) - vp.height / 2;
      return { zoom, x: ax - (ax - prev.x) * k, y: ay - (ay - prev.y) * k };
    });
  const zoomAtRef = useRef(zoomAt);
  zoomAtRef.current = zoomAt;
  const zoomBy = (factor: number) => zoomAt(factor);
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      const rect = el.getBoundingClientRect();
      zoomAtRef.current(Math.exp(-dy * 0.0015), e.clientX - rect.left, e.clientY - rect.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);
  const edgeBtn = "h-20 w-6 rounded-l-full rounded-r-none bg-card/80 p-0 text-muted-foreground shadow-[var(--shadow-soft)] backdrop-blur-sm active:bg-muted active:text-card-foreground disabled:opacity-30 [&_svg]:size-3.5";
  const pillBtn = "flex h-7 w-7 items-center justify-center rounded-full text-card-foreground hover:bg-muted disabled:opacity-40";
  return (
    <section className="flex min-h-0 flex-1 flex-col bg-muted/40" aria-label={t.workspace.preview}>
      <div ref={containerRef} className="relative min-h-0 flex-1 overflow-hidden">
        <canvas ref={canvasRef} aria-label={t.workspace.preview} className="absolute inset-0 h-full w-full touch-none cursor-grab active:cursor-grabbing"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            if (event.isPrimary) {
              pointersRef.current.clear();
              pinchRef.current = null;
            }
            pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
            if (pointersRef.current.size === 2) {
              const [a, b] = [...pointersRef.current.values()];
              pinchRef.current = { distance: Math.hypot(a!.x - b!.x, a!.y - b!.y) };
              dragRef.current = null;
            } else if (pointersRef.current.size === 1) {
              dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            }
          }}
          onPointerMove={(event) => {
            if (!pointersRef.current.has(event.pointerId)) return;
            pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
            const pinch = pinchRef.current;
            if (pinch && pointersRef.current.size >= 2) {
              const [a, b] = [...pointersRef.current.values()];
              const distance = Math.hypot(a!.x - b!.x, a!.y - b!.y);
              if (pinch.distance > 0 && distance > 0) {
                const rect = event.currentTarget.getBoundingClientRect();
                zoomAt(distance / pinch.distance, (a!.x + b!.x) / 2 - rect.left, (a!.y + b!.y) / 2 - rect.top);
              }
              pinch.distance = distance;
              return;
            }
            const drag = dragRef.current;
            if (!drag || drag.id !== event.pointerId) return;
            const dx = event.clientX - drag.x; const dy = event.clientY - drag.y;
            dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            setView((prev) => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
          }}
          onPointerUp={(event) => { pointersRef.current.delete(event.pointerId); pinchRef.current = null; dragRef.current = null; }}
          onPointerCancel={(event) => { pointersRef.current.delete(event.pointerId); pinchRef.current = null; dragRef.current = null; }}
        />
        {!isMobile && (
          <div className="absolute bottom-3 left-4 flex items-center gap-1 rounded-full border border-border/60 bg-card/90 p-1 shadow-[var(--shadow-soft)] backdrop-blur-sm">
            <button type="button" onClick={() => zoomBy(1 / 1.25)} disabled={view.zoom <= 0.25 + 1e-3} aria-label={t.workspace.zoomOut} title={t.workspace.zoomOut} className={pillBtn}><Minus className="h-3.5 w-3.5" /></button>
            <button type="button" onClick={() => setView({ zoom: 1, x: 0, y: 0 })} aria-label={t.workspace.fitPreview} title={t.workspace.fitPreview} className="flex min-w-12 items-center justify-center gap-1 rounded-full px-2 py-1 font-mono text-[11px] text-card-foreground hover:bg-muted"><Maximize className="h-3 w-3" />{Math.round(view.zoom * 100)}%</button>
            <button type="button" onClick={() => zoomBy(1.25)} disabled={view.zoom >= 16 - 1e-3} aria-label={t.workspace.zoomIn} title={t.workspace.zoomIn} className={pillBtn}><Plus className="h-3.5 w-3.5" /></button>
          </div>
        )}
        {isMobile && createPortal(
          <div className="fixed right-0 top-1/2 z-50 flex -translate-y-1/2 flex-col gap-1">
            <Button variant="ghost" size="icon" type="button" onClick={() => zoomBy(1.25)} disabled={view.zoom >= 16 - 1e-3} aria-label={t.workspace.zoomIn} className={edgeBtn}><Plus className="h-3.5 w-3.5" /></Button>
            <Button variant="ghost" size="icon" type="button" onClick={() => zoomBy(1 / 1.25)} disabled={view.zoom <= 0.25 + 1e-3} aria-label={t.workspace.zoomOut} className={edgeBtn}><Minus className="h-3.5 w-3.5" /></Button>
          </div>,
          document.body,
        )}
      </div>
    </section>
  );
}
