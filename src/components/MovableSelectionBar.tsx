import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { selectionScrollTarget } from "@/lib/selection-scroll";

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
  const touchScrollRef = useRef<{ x: number; y: number; scroll: number; lastX: number; run: number; axis: "x" | "y" | null } | null>(null);
  const suppressClickRef = useRef(false);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const updateEdges = useCallback(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const max = scroller.scrollWidth - scroller.clientWidth;
    const next = { left: scroller.scrollLeft > 1, right: scroller.scrollLeft < max - 1 };
    setEdges((prev) => (prev.left === next.left && prev.right === next.right ? prev : next));
  }, []);
  const glideTo = (end: "start" | "end") => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    scroller.scrollTo({
      left: end === "start" ? 0 : scroller.scrollWidth - scroller.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };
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

  const settleScroll = useCallback((deltaX = 0) => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const target = selectionScrollTarget(deltaX, scroller.scrollLeft, maxScroll);
    if (Math.abs(scroller.scrollLeft - target) < 1) return;
    scroller.scrollTo({
      left: target,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, []);

  const scheduleSettle = useCallback(() => {
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    settleTimerRef.current = setTimeout(() => {
      if (!touchScrollRef.current) settleScroll();
    }, 160);
  }, [settleScroll]);

  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller || hidden) return;
    const content = scroller.firstElementChild;
    const onResize = () => { updateEdges(); scheduleSettle(); };
    const observer = new ResizeObserver(onResize);
    observer.observe(scroller);
    if (content) observer.observe(content);
    const frame = requestAnimationFrame(onResize);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    };
  }, [children, hidden, scheduleSettle, updateEdges]);

  const moveTouchScroll = (event: React.TouchEvent<HTMLDivElement>) => {
    const state = touchScrollRef.current;
    const scroller = scrollRef.current;
    const touch = event.touches[0];
    if (!state || !scroller || !touch) return;
    const dx = touch.clientX - state.x;
    const dy = touch.clientY - state.y;
    if (!state.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 6) {
      state.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    if (state.axis !== "x") return;
    suppressClickRef.current = true;
    const step = touch.clientX - state.lastX;
    // Direction of the latest motion: reset the run whenever the finger reverses.
    if (step !== 0) state.run = Math.sign(step) === Math.sign(state.run) ? state.run + step : step;
    state.lastX = touch.clientX;
    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    scroller.scrollLeft = Math.min(maxScroll, Math.max(0, state.scroll - dx));
  };

  const finishTouchScroll = () => {
    const state = touchScrollRef.current;
    touchScrollRef.current = null;
    if (!state) return;
    settleScroll(state.axis === "x" ? state.run : 0);
    if (suppressClickRef.current) setTimeout(() => { suppressClickRef.current = false; }, 0);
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
          <span className="mx-0.5 h-4 w-px shrink-0 bg-border/70" aria-hidden="true" />
          <div className="relative min-w-0">
          <div
            ref={scrollRef}
            className="no-scrollbar min-w-0 overflow-x-auto overscroll-x-contain touch-pan-y rounded-r-full"
            data-selection-bar-scroll
            onScroll={() => { updateEdges(); scheduleSettle(); }}
            onTouchStart={(event) => {
              const touch = event.touches[0];
              const scroller = scrollRef.current;
              suppressClickRef.current = false;
              touchScrollRef.current = touch && scroller
                ? { x: touch.clientX, y: touch.clientY, scroll: scroller.scrollLeft, lastX: touch.clientX, run: 0, axis: null }
                : null;
            }}
            onTouchMove={moveTouchScroll}
            onTouchEnd={finishTouchScroll}
            onClickCapture={(event) => {
              if (!suppressClickRef.current) return;
              suppressClickRef.current = false;
              event.preventDefault();
              event.stopPropagation();
            }}
            onTouchCancel={() => { touchScrollRef.current = null; settleScroll(); }}
          >
            <div className="flex w-max items-center gap-1 whitespace-nowrap pr-4 [&>*]:shrink-0">
              {children}
            </div>
          </div>
            <button
              type="button"
              aria-label="Scroll selection controls to start"
              aria-hidden={!edges.left}
              tabIndex={edges.left ? 0 : -1}
              onClick={() => glideTo("start")}
              className={`absolute inset-y-0 left-0 rounded-l-md z-10 flex w-7 items-center justify-center bg-gradient-to-r from-card via-card/90 to-transparent text-muted-foreground transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none md:hidden ${edges.left ? "opacity-100 translate-x-0" : "pointer-events-none opacity-0 -translate-x-1"}`}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Scroll selection controls to end"
              aria-hidden={!edges.right}
              tabIndex={edges.right ? 0 : -1}
              onClick={() => glideTo("end")}
              className={`absolute inset-y-0 right-0 rounded-r-full z-10 flex w-7 items-center justify-center bg-gradient-to-l from-card via-card/90 to-transparent text-muted-foreground transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none md:hidden ${edges.right ? "opacity-100 translate-x-0" : "pointer-events-none opacity-0 translate-x-1"}`}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
