import { useEffect, useRef, useState, type RefObject } from "react";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

/** Touch joystick that scrolls a container while the knob is held off-centre. */
export function PanJoystick({ targetRef }: { targetRef: RefObject<HTMLDivElement | null> }) {
  const RADIUS = 34;
  const baseRef = useRef<HTMLDivElement>(null);
  const vec = useRef({ x: 0, y: 0 });
  const raf = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const tick = () => {
    const el = targetRef.current;
    const { x, y } = vec.current;
    if (el && (x || y)) {
      const speed = 14;
      el.scrollLeft += x * speed;
      el.scrollTop += y * speed;
    }
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

  const update = (cx: number, cy: number) => {
    const r = baseRef.current!.getBoundingClientRect();
    let dx = cx - (r.left + r.width / 2);
    let dy = cy - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > RADIUS) { dx = (dx / d) * RADIUS; dy = (dy / d) * RADIUS; }
    setKnob({ x: dx, y: dy });
    const m = Math.hypot(dx, dy) / RADIUS;
    const k = m < 0.12 ? 0 : (m * m) / Math.max(m, 1e-6); // ease-in, dead zone
    vec.current = { x: (dx / RADIUS) * k, y: (dy / RADIUS) * k };
  };
  const end = () => {
    vec.current = { x: 0, y: 0 };
    setKnob({ x: 0, y: 0 });
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
  };

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Move canvas"
      className="absolute bottom-14 right-4 z-20 flex h-28 w-28 touch-none select-none items-center justify-center rounded-full border border-border/70 bg-muted/80 shadow-[var(--shadow-soft)] backdrop-blur-sm"
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e.clientX, e.clientY);
        if (!raf.current) raf.current = requestAnimationFrame(tick);
      }}
      onPointerMove={(e) => { if (raf.current) update(e.clientX, e.clientY); }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div
        className="relative flex h-14 w-14 items-center justify-center rounded-full border border-border/60 bg-card text-muted-foreground shadow-md"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      >
        <ChevronUp className="absolute top-0 h-4 w-4" />
        <ChevronDown className="absolute bottom-0 h-4 w-4" />
        <ChevronLeft className="absolute left-0 h-4 w-4" />
        <ChevronRight className="absolute right-0 h-4 w-4" />
      </div>
    </div>
  );
}
