import { useRef, useState, type PointerEvent } from "react";
import { Check, Square, SquareDashed, Circle, CircleDashed, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { drawShape, shapeContains, shapePaints, moveRectangle, resizeRectangle, shapeLabels, type ShapeKind, type Rectangle, type RectangleHandle } from "@/lib/rectangle";

interface Props {
  kind: ShapeKind;
  shape: Rectangle | null;
  cols: number; rows: number; cellW: number; cellH: number; color: string;
  onCommit: (shape: Rectangle, fresh: boolean) => void;
  onFinish: () => void;
  onRemove: () => void;
}
const handles: {id: RectangleHandle; x: number; y: number}[] = [
  {id:"nw",x:0,y:0},{id:"n",x:0.5,y:0},{id:"ne",x:1,y:0},
  {id:"w",x:0,y:0.5},{id:"e",x:1,y:0.5},
  {id:"sw",x:0,y:1},{id:"s",x:0.5,y:1},{id:"se",x:1,y:1},
];
export function RectangleOverlay({kind, shape, cols, rows, cellW, cellH, color, onCommit, onFinish, onRemove}: Props) {
  const {lang} = useI18n();
  const text = shapeLabels(lang, kind);
  const surface = useRef<HTMLDivElement>(null);
  const gesture = useRef<{id:number; x:number; y:number; original:Rectangle | null; handle:RectangleHandle | null; fresh:boolean; latest:Rectangle} | null>(null);
  const [draft, setDraft] = useState<Rectangle | null>(null);
  const live = draft ?? shape;
  const controlTop = live
    ? live.y * cellH >= 62
      ? live.y * cellH - 62
      : (live.y + live.height) * cellH + 62 <= rows * cellH + 40
        ? (live.y + live.height) * cellH + 16
        : live.y * cellH - 62
    : 0;
  const point = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = surface.current?.getBoundingClientRect();
    return {x:Math.max(0,Math.min(cols-1,Math.floor((event.clientX-(bounds?.left ?? 0))/cellW))), y:Math.max(0,Math.min(rows-1,Math.floor((event.clientY-(bounds?.top ?? 0))/cellH)))};
  };
  const update = (event: PointerEvent<HTMLDivElement>) => {
    const state = gesture.current;
    if (!state || state.id !== event.pointerId) return;
    const p = point(event);
    state.latest = !state.original
      ? drawShape(kind,state.x,state.y,p.x,p.y,cols,rows,color,event.altKey,cellW/cellH)
      : state.handle
        ? resizeRectangle(state.original,state.handle,p.x-state.x,p.y-state.y,cols,rows,event.altKey)
        : moveRectangle(state.original,p.x-state.x,p.y-state.y,cols,rows);
    setDraft(state.latest);
  };
  return <div ref={surface} data-rectangle-surface data-testid="shape-surface" data-shape-kind={kind} className="absolute inset-0 cursor-crosshair select-none" style={{touchAction:"none"}}
    onPointerDown={event => {
      if (event.button !== 0 || (event.target as HTMLElement).closest("[data-rectangle-controls]")) return;
      if (gesture.current) { gesture.current=null; setDraft(null); return; }
      event.preventDefault(); event.stopPropagation();
      const p = point(event);
      const handle = (event.target as HTMLElement).closest<HTMLElement>("[data-rectangle-handle]")?.dataset['rectangleHandle'] as RectangleHandle | undefined;
      const inside = shape && shapeContains(shape, p.x, p.y);
      const original = handle || inside ? shape : null;
      const initial = original ?? drawShape(kind,p.x,p.y,p.x,p.y,cols,rows,color,event.altKey,cellW/cellH);
      gesture.current={id:event.pointerId,x:p.x,y:p.y,original,handle:handle ?? null,fresh:!original,latest:initial};
      event.currentTarget.setPointerCapture(event.pointerId); setDraft(initial);
    }}
    onPointerMove={update}
    onPointerUp={event => {
      const state=gesture.current; if (!state || state.id !== event.pointerId) return;
      update(event); gesture.current=null; setDraft(null);
      event.currentTarget.releasePointerCapture(event.pointerId);
      onCommit(state.latest,state.fresh);
    }}
    onPointerCancel={() => {gesture.current=null; setDraft(null);}}
    onLostPointerCapture={() => {gesture.current=null; setDraft(null);}}
  >
    {live && <>
      <div data-rectangle-outline className="pointer-events-none absolute border-2 border-dashed border-primary" style={{left:live.x*cellW,top:live.y*cellH,width:live.width*cellW,height:live.height*cellH}}>
        {draft && <svg className="absolute inset-0 h-full w-full opacity-60" viewBox={`0 0 ${live.width} ${live.height}`} preserveAspectRatio="none" shapeRendering="crispEdges">
          {Array.from({length:live.height}, (_,y) => Array.from({length:live.width}, (_,x) => shapePaints(live,live.x+x,live.y+y) ? <rect key={`${x}:${y}`} x={x} y={y} width="1" height="1" fill={live.color} /> : null))}
        </svg>}
        {handles.map(handle => <Button key={handle.id} variant="outline" size="icon" data-rectangle-handle={handle.id} aria-label={`${text.resize} ${handle.id}`} title={`${text.resize} (Alt)`} className="pointer-events-auto absolute h-4 w-4 rounded-sm border-primary bg-card p-0" style={{left:`${handle.x*100}%`,top:`${handle.y*100}%`,transform:"translate(-50%, -50%)",cursor:`${handle.id}-resize`}} />)}
      </div>
      {!draft && <div data-rectangle-controls className="absolute z-10 flex items-center gap-1 rounded-md border border-border bg-card p-1 shadow-sm cursor-default" style={{left:Math.max(0,Math.min(live.x*cellW,cols*cellW-168)),top:controlTop}} onPointerDown={event=>event.stopPropagation()}>
        <Button size="icon" variant={live.filled ? "secondary":"ghost"} aria-label={text.filled} title={text.filled} aria-pressed={live.filled} onClick={()=>onCommit({...live,filled:true},false)}>{kind === "circle" ? <Circle /> : <Square />}</Button>
        <Button size="icon" variant={!live.filled ? "secondary":"ghost"} aria-label={text.outline} title={text.outline} aria-pressed={!live.filled} onClick={()=>onCommit({...live,filled:false},false)}>{kind === "circle" ? <CircleDashed /> : <SquareDashed />}</Button>
        <Button size="icon" variant="ghost" aria-label={text.remove} title={text.remove} onClick={onRemove}><Trash2 /></Button>
        <Button size="icon" variant="ghost" aria-label={text.done} title={text.done} onClick={onFinish}><Check /></Button>
      </div>}
    </>}
  </div>;
}
