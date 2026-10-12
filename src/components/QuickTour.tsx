import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Brush, Eraser, PaintBucket, Scan, CircleHelp, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useI18n } from "@/hooks/use-i18n";
import { QUICK_TOUR, TOUR_TOOLS, TOUR_RECORDINGS, type TourTool } from "@/lib/quick-tour";
import { track } from "@/lib/analytics";

const ICONS = { brush: Brush, eraser: Eraser, fill: PaintBucket, select: Scan };

function ChartPreview({ tool, label, pauseLabel, playLabel }: { tool: TourTool; label: string; pauseLabel: string; playLabel: string }) {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setFrame((value) => (value + 1) % 8), 600);
    return () => window.clearInterval(timer);
  }, [playing]);

  const motif = (row: number, col: number) => (row === 1 && col === 1) || (row === 2 && col !== 3) || (row === 3 && col === 1);
  return (
    <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-muted/40">
      <svg viewBox="0 0 480 270" className="h-full w-full" role="img" aria-label={label}>
        {Array.from({ length: 112 }, (_, index) => {
          const row = Math.floor(index / 14);
          const col = index % 14;
          const original = motif(row - 1, col - 1);
          let colored = original;
          if (tool === "brush") colored = original && index % 14 + row <= frame + 2;
          if (tool === "eraser") colored = original && index % 14 + row > frame + 2;
          if (tool === "select") colored = row >= 1 && row <= 5 && col >= 1 && col <= 3 + Math.min(frame, 7) && motif(row - 1, (col - 1) % 4);
          return <rect key={index} x={44 + col * 28} y={23 + row * 28} width="27" height="27" rx="2" className={colored ? (tool === "fill" && frame >= 3 ? "fill-chart-4" : "fill-primary") : "fill-card"} />;
        })}
        {tool === "select" && <rect x="70" y="49" width={115 + Math.min(frame, 7) * 28} height="144" rx="2" className="fill-none stroke-foreground" strokeWidth="2" strokeDasharray="5 4" />}
        <circle cx={tool === "select" ? 185 + Math.min(frame, 7) * 28 : 86 + Math.min(frame, 5) * 28} cy={tool === "select" ? 193 : 107} r="7" className="fill-foreground stroke-card" strokeWidth="2" />
      </svg>
      <Button variant="secondary" size="icon" className="absolute bottom-3 right-3 h-8 w-8" aria-label={playing ? pauseLabel : playLabel} title={playing ? pauseLabel : playLabel} onClick={() => setPlaying((value) => !value)}>
        {playing ? <Pause /> : <Play />}
      </Button>
    </div>
  );
}

export function QuickTour() {
  const { lang } = useI18n();
  const copy = QUICK_TOUR[lang];
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const tool = TOUR_TOOLS[step] ?? "brush";
  const details = copy.tools[tool];
  const recording = TOUR_RECORDINGS[tool];
  const videoRef = useRef<HTMLVideoElement>(null);

  // Start the recording playing as soon as the tour opens or the tab changes.
  useEffect(() => {
    if (!open || !recording) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => videoRef.current?.play().catch(() => {}), 150);
    return () => window.clearTimeout(timer);
  }, [open, tool, recording]);

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => { setStep(0); setOpen(true); track("quick_tour_open"); }} className="h-9 shrink-0 gap-1.5 rounded-full border-border/60 bg-card/60 px-3 shadow-[var(--shadow-soft)] hover:bg-card">
        <CircleHelp className="h-3.5 w-3.5" />{copy.title}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-lg p-5 sm:p-6">
          <DialogHeader className="pr-6 text-left">
            <DialogTitle className="font-display text-xl">{copy.title}</DialogTitle>
            <DialogDescription>{copy.intro}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-4 gap-1 rounded-lg bg-muted/60 p-1" role="tablist" aria-label={copy.title}>
            {TOUR_TOOLS.map((id, index) => {
              const Icon = ICONS[id];
              return <Button key={id} role="tab" id={`tour-tab-${id}`} aria-selected={step === index} aria-controls="tour-panel" variant={step === index ? "secondary" : "ghost"} className="h-auto min-h-12 flex-col gap-1 whitespace-normal px-1 py-2 text-[11px] leading-tight sm:text-xs" onClick={() => setStep(index)} onKeyDown={(event) => {
                const next = event.key === "ArrowRight" ? (index + 1) % 4 : event.key === "ArrowLeft" ? (index + 3) % 4 : event.key === "Home" ? 0 : event.key === "End" ? 3 : null;
                if (next === null) return;
                event.preventDefault(); setStep(next); document.getElementById(`tour-tab-${TOUR_TOOLS[next]}`)?.focus();
              }} tabIndex={step === index ? 0 : -1}><Icon />{copy.tools[id].title}</Button>;
            })}
          </div>
          <div id="tour-panel" role="tabpanel" aria-labelledby={`tour-tab-${tool}`} className="space-y-4">
            {recording ? <video key={tool} ref={videoRef} src={recording} muted loop playsInline controls className="aspect-video w-full rounded-lg border border-border bg-muted object-contain" aria-label={details.title} /> : <ChartPreview key={tool} tool={tool} label={copy.preview} pauseLabel={copy.pause} playLabel={copy.play} />}
            <div className="min-h-36 space-y-3">
              <h3 className="font-display text-lg font-semibold">{details.description}</h3>
              <ol className="space-y-2 text-sm text-muted-foreground">
                {details.steps.map((text, index) => <li key={text} className="flex gap-3"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">{index + 1}</span><span>{text}</span></li>)}
              </ol>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
            <Button variant="ghost" size="sm" disabled={step === 0} onClick={() => setStep((value) => value - 1)}><ArrowLeft />{copy.back}</Button>
            <span className="text-xs tabular-nums text-muted-foreground">{step + 1} / 4</span>
            <Button size="sm" onClick={() => { if (step === 3) { setOpen(false); track("quick_tour_complete"); } else setStep((value) => value + 1); }}>{step === 3 ? copy.done : copy.next}<ArrowRight /></Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}