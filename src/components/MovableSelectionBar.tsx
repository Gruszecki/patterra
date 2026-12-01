import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

/** UI-only positioning; dragging the bar must never enter chart history. */
export function MovableSelectionBar({ left, top, hidden, children }: {
  left: number;
  top: number;
  hidden: boolean;
  children: ReactNode;
}) {
  const barRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{
    pointerId: number;
    x: number;
    y: number;
    offset: { x: number; y: number };
    rect: DOMRect;
    bounds: { left: number; top: number; right: number; bottom: number };
  } | null>(null);
  const boundsFor = (bar: HTMLElement) => {
    const area = bar.closest("[data-selection-bar-bounds]")?.getBoundingClientRect();
    return {
      left: Math.max(0, area?.left ?? 0) + 8,
      top: Math.max(0, area?.top ?? 0) + 8,
      right: Math.min(window.innerWidth, area?.right ?? window.innerWidth) - 8,
      bottom: Math.min(window.innerHeight, area?.bottom ?? window.innerHeight) - 8,
    };
  };

  // Keep the initial bar reachable even when selecting along a screen edge.
  useLayoutEffect(() => {
    const keepVisible = () => {
      const bar = barRef.current;
      if (!bar || hidden || dragRef.current) return;
      const rect = bar.getBoundingClientRect();
      const b = boundsFor(bar);
      const dx = Math.max(b.left - rect.left, Math.min(0, b.right - rect.right));
      const dy = Math.max(b.top - rect.top, Math.min(0, b.bottom - rect.bottom));
      if (dx || dy) setOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    };
    keepVisible();
    const frame = requestAnimationFrame(keepVisible);
    window.addEventListener("resize", keepVisible);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", keepVisible);
    };
  }, [left, top, hidden]);

  return (
    <div
      ref={barRef}
      role="toolbar"
      aria-label="Selection attributes"
      className="absolute z-30 flex w-max max-w-[calc(100vw-7rem)] -translate-y-full items-center gap-1 rounded-full border border-border/60 bg-card/95 p-1 shadow-[var(--shadow-cozy)] backdrop-blur-sm md:max-w-[calc(100vw-1rem)]"
      style={{ left: left + offset.x, top: top + offset.y, visibility: hidden ? "hidden" : "visible" }}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Move selection bar"
        title="Drag to move selection bar"
        className={`h-7 w-6 shrink-0 touch-none rounded-full text-muted-foreground ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
        onPointerDown={(event) => {
          if (event.button !== 0 || dragRef.current) return;
          const bar = barRef.current;
          if (!bar) return;
          event.preventDefault();
          event.stopPropagation();
          try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* pointer already gone */ }
          dragRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, offset, rect: bar.getBoundingClientRect(), bounds: boundsFor(bar) };
          setDragging(true);
        }}
        onPointerMove={(event) => {
          const drag = dragRef.current;
          if (!drag || drag.pointerId !== event.pointerId) return;
          event.stopPropagation();
          const b = drag.bounds;
          const dx = Math.max(b.left - drag.rect.left, Math.min(event.clientX - drag.x, b.right - drag.rect.right));
          const dy = Math.max(b.top - drag.rect.top, Math.min(event.clientY - drag.y, b.bottom - drag.rect.bottom));
          setOffset({ x: drag.offset.x + dx, y: drag.offset.y + dy });
        }}
        onPointerUp={(event) => {
          if (dragRef.current?.pointerId !== event.pointerId) return;
          event.stopPropagation();
          dragRef.current = null;
          setDragging(false);
          if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
        }}
        onPointerCancel={() => { dragRef.current = null; setDragging(false); }}
        onLostPointerCapture={() => { dragRef.current = null; setDragging(false); }}
      >
        <GripVertical aria-hidden="true" />
      </Button>
      <span className="mx-0.5 h-4 w-px shrink-0 bg-border/70" aria-hidden="true" />
      <div
        className="no-scrollbar min-w-0 overflow-x-auto overscroll-x-contain touch-pan-x rounded-r-full"
        data-selection-bar-scroll
      >
        <div className="flex w-max items-center gap-1 whitespace-nowrap pr-4 [&>*]:shrink-0">
          {children}
        </div>
      </div>
    </div>
  );
}