import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

/** UI-only positioning; dragging the bar must never enter chart history. */
export function MovableSelectionBar({ left, top, hidden, children }: {
  left: number;
  top: number;
  hidden: boolean;
  children: ReactNode;
}) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const touchScrollRef = useRef<{ x: number; y: number } | null>(null);
  const [scrollEdges, setScrollEdges] = useState({ start: false, end: false });
  const [portalReady, setPortalReady] = useState(false);
  useEffect(() => setPortalReady(true), []);
  // The first selection in each tool session supplies the default position.
  // Later selections only move the chart anchor, never the floating controls.
  const [home, setHome] = useState<{ x: number; y: number } | null>(null);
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
  const viewportBounds = () => ({
    left: 8,
    top: 8,
    right: window.innerWidth - 8,
    bottom: window.innerHeight - 8,
  });

  useLayoutEffect(() => {
    if (hidden || home) return;
    const rect = anchorRef.current?.getBoundingClientRect();
    if (rect) setHome({ x: rect.left, y: rect.top });
  }, [left, top, hidden, home]);

  const updateScrollEdges = useCallback(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const next = {
      start: scroller.scrollLeft > 1,
      end: scroller.scrollLeft < maxScroll - 1,
    };
    setScrollEdges((previous) => (
      previous.start === next.start && previous.end === next.end ? previous : next
    ));
  }, []);

  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller || hidden) return;
    const content = scroller.firstElementChild;
    const observer = new ResizeObserver(updateScrollEdges);
    observer.observe(scroller);
    if (content) observer.observe(content);
    const frame = requestAnimationFrame(updateScrollEdges);
    window.addEventListener("resize", updateScrollEdges);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", updateScrollEdges);
    };
  }, [children, hidden, updateScrollEdges]);

  const scrollToEdge = useCallback((direction: -1 | 1) => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollTo({
      left: direction === 1 ? maxScroll : 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, []);

  const finishTouchScroll = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchScrollRef.current;
    touchScrollRef.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    // A deliberate leftward swipe reveals everything remaining on the right.
    if (dx < -3 && Math.abs(dx) > Math.abs(dy)) scrollToEdge(1);
  };

  // Keep the bar reachable without tying it to the canvas or selection bounds.
  useLayoutEffect(() => {
    const keepVisible = () => {
      const bar = barRef.current;
      if (!bar || hidden || !home || dragRef.current) return;
      const rect = bar.getBoundingClientRect();
      const b = viewportBounds();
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
  }, [home, hidden]);

  return (
    <>
      <div
        ref={anchorRef}
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0"
        style={{ left, top }}
      />
      {portalReady && createPortal(
        <div
          ref={barRef}
          role="toolbar"
          aria-label="Selection attributes"
          className="fixed z-40 flex w-max max-w-[calc(100vw-7rem)] -translate-y-full items-center gap-1 rounded-full border border-border/60 bg-card/95 p-1 shadow-[var(--shadow-cozy)] backdrop-blur-sm md:max-w-[calc(100vw-1rem)]"
          style={{
            left: (home?.x ?? 0) + offset.x,
            top: (home?.y ?? 0) + offset.y,
            visibility: hidden || !home ? "hidden" : "visible",
          }}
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
              dragRef.current = {
                pointerId: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                offset,
                rect: bar.getBoundingClientRect(),
                bounds: viewportBounds(),
              };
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
          <span
            className={`flex w-5 shrink-0 items-center overflow-hidden transition-all duration-200 ease-out md:hidden ${scrollEdges.start ? "translate-x-0 opacity-100" : "pointer-events-none -translate-x-1 opacity-0"}`}
            aria-hidden={!scrollEdges.start}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Scroll selection controls left"
              title="Scroll selection controls left"
              tabIndex={scrollEdges.start ? 0 : -1}
              className="h-7 w-5 shrink-0 rounded-full text-muted-foreground"
              onClick={() => scrollToEdge(-1)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          </span>
          <span className="mx-0.5 h-4 w-px shrink-0 bg-border/70" aria-hidden="true" />
          <div
            ref={scrollRef}
            className="no-scrollbar min-w-0 overflow-x-auto overscroll-x-contain touch-pan-x rounded-r-full"
            data-selection-bar-scroll
            onScroll={updateScrollEdges}
            onTouchStart={(event) => {
              const touch = event.touches[0];
              touchScrollRef.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
            }}
            onTouchEnd={finishTouchScroll}
            onTouchCancel={() => { touchScrollRef.current = null; }}
          >
            <div className="flex w-max items-center gap-1 whitespace-nowrap pr-4 [&>*]:shrink-0">
              {children}
            </div>
          </div>
          <span
            className={`flex w-5 shrink-0 items-center overflow-hidden transition-all duration-200 ease-out md:hidden ${scrollEdges.end ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-1 opacity-0"}`}
            aria-hidden={!scrollEdges.end}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Scroll selection controls right"
              title="Scroll selection controls right"
              tabIndex={scrollEdges.end ? 0 : -1}
              className="h-7 w-5 shrink-0 rounded-full text-muted-foreground"
              onClick={() => scrollToEdge(1)}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </span>
        </div>,
        document.body,
      )}
    </>
  );
}
