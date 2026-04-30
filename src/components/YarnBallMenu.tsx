import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Sun,
  Moon,
  Save,
  Upload,
  Download,
  FolderOpen,
  Languages,
  LogIn,
  LogOut,
  Info,
  Github,
  Mail,
  Sparkles,
} from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/hooks/use-i18n";
import { useAuth } from "@/hooks/use-auth";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { LANGUAGES, type Language } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { YarnBallSphere } from "./YarnBallSphere";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenLoad: () => void;
  onSignIn: () => void;
  onExport: () => void;
  onImport: () => void;
  onSave: () => void;
}

interface YarnItem {
  id: string;
  label: string;
  icon: ReactNode;
  onSelect: () => void;
  /** When true, the menu stays open after activation (toggles, language picker). */
  keepOpen?: boolean;
  section: "settings" | "files" | "account" | "about";
  /** Optional content rendered next to the chip (e.g. language abbr). */
  badge?: string;
}

const SPHERE_RADIUS = 165; // px
const SCENE_SIZE = 420; // px
const PERSPECTIVE = 1100;

/**
 * Spreads N points roughly evenly on a unit sphere using a Fibonacci lattice.
 * Returns vectors in sphere-local coordinates (x,y,z) with |v|=1.
 */
function fibonacciSphere(n: number): { x: number; y: number; z: number }[] {
  const points: { x: number; y: number; z: number }[] = [];
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / Math.max(1, n - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = phi * i;
    points.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r });
  }
  return points;
}

/** Apply rotation rx (around X) then ry (around Y) to a unit vector. */
function rotate(
  v: { x: number; y: number; z: number },
  rx: number,
  ry: number,
): { x: number; y: number; z: number } {
  // Rotate around X
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y1 = v.y * cosX - v.z * sinX;
  const z1 = v.y * sinX + v.z * cosX;
  // Rotate around Y
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x2 = v.x * cosY + z1 * sinY;
  const z2 = -v.x * sinY + z1 * cosY;
  return { x: x2, y: y1, z: z2 };
}

export function YarnBallMenu({
  open,
  onOpenChange,
  onOpenLoad,
  onSignIn,
  onExport,
  onImport,
  onSave,
}: Props) {
  const { t, lang, setLang } = useI18n();
  const { theme, toggle: toggleTheme } = useTheme();
  const { user, signOut } = useAuth();
  const reducedMotion = useReducedMotion();

  const [aboutOpen, setAboutOpen] = useState(false);
  const [langPickerOpen, setLangPickerOpen] = useState(false);

  // Build the active item list. Auth items depend on session state.
  const items = useMemo<YarnItem[]>(() => {
    const currentLang = LANGUAGES.find((l) => l.id === lang) ?? LANGUAGES[0];
    const arr: YarnItem[] = [
      {
        id: "language",
        label: t.menu.languageItem(currentLang.label),
        icon: <Languages className="h-4 w-4" />,
        onSelect: () => setLangPickerOpen(true),
        keepOpen: true,
        section: "settings",
        badge: currentLang.abbr,
      },
      {
        id: "theme",
        label: theme === "dark" ? t.menu.themeLight : t.menu.themeDark,
        icon: theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
        onSelect: () => toggleTheme(),
        keepOpen: true,
        section: "settings",
      },
      {
        id: "save",
        label: t.topbar.savePattern,
        icon: <Save className="h-4 w-4" />,
        onSelect: onSave,
        section: "files",
      },
      {
        id: "patterns",
        label: t.topbar.patterns,
        icon: <FolderOpen className="h-4 w-4" />,
        onSelect: onOpenLoad,
        section: "files",
      },
      {
        id: "import",
        label: t.import.button,
        icon: <Upload className="h-4 w-4" />,
        onSelect: onImport,
        section: "files",
      },
      {
        id: "export",
        label: t.export.button,
        icon: <Download className="h-4 w-4" />,
        onSelect: onExport,
        section: "files",
      },
    ];

    if (user) {
      arr.push({
        id: "signout",
        label: t.auth.signOut,
        icon: <LogOut className="h-4 w-4" />,
        onSelect: () => signOut(),
        section: "account",
      });
    } else {
      arr.push({
        id: "signin",
        label: t.auth.signIn,
        icon: <LogIn className="h-4 w-4" />,
        onSelect: onSignIn,
        section: "account",
      });
    }

    arr.push(
      {
        id: "about",
        label: t.menu.about,
        icon: <Info className="h-4 w-4" />,
        onSelect: () => setAboutOpen(true),
        keepOpen: true,
        section: "about",
      },
      {
        id: "github",
        label: t.menu.github,
        icon: <Github className="h-4 w-4" />,
        onSelect: () => {
          window.open("https://github.com", "_blank", "noopener,noreferrer");
        },
        keepOpen: true,
        section: "about",
      },
      {
        id: "feedback",
        label: t.menu.feedback,
        icon: <Mail className="h-4 w-4" />,
        onSelect: () => {
          window.location.href = "mailto:hello@patterra.app";
        },
        keepOpen: true,
        section: "about",
      },
    );
    return arr;
  }, [t, theme, lang, user, onSave, onOpenLoad, onImport, onExport, onSignIn, signOut, toggleTheme]);

  // Sphere-local positions for each item (Fibonacci lattice).
  const positions = useMemo(() => fibonacciSphere(items.length), [items.length]);

  // Rotation state: euler angles in radians.
  const rxRef = useRef(0.2);
  const ryRef = useRef(0);
  const targetRxRef = useRef(0.2);
  const targetRyRef = useRef(0);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const idleStartRef = useRef<number>(typeof performance !== "undefined" ? performance.now() : 0);

  // Force re-render of items whenever rotation is updated.
  const [, setTick] = useState(0);

  // Animation loop
  useEffect(() => {
    if (!open || reducedMotion) return;
    let raf = 0;
    let prev = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      // Idle drift if the user hasn't moved recently and isn't dragging.
      const idle = !draggingRef.current && now - idleStartRef.current > 600;
      if (idle) {
        targetRyRef.current += dt * 0.25; // slow spin around Y
        targetRxRef.current += Math.sin(now / 4000) * dt * 0.05;
      }

      // Ease current rotation toward target.
      const k = 1 - Math.pow(0.001, dt); // smooth follow factor
      rxRef.current += (targetRxRef.current - rxRef.current) * k;
      ryRef.current += (targetRyRef.current - ryRef.current) * k;

      setTick((n) => (n + 1) % 1_000_000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [open, reducedMotion]);

  // Reset rotation when reopening for a clean entrance.
  useEffect(() => {
    if (open) {
      rxRef.current = 0.2;
      ryRef.current = 0;
      targetRxRef.current = 0.2;
      targetRyRef.current = 0;
      idleStartRef.current = performance.now();
      setTick((n) => n + 1);
    }
  }, [open]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (reducedMotion) return;
      const rect = sceneRef.current?.getBoundingClientRect();
      if (!rect) return;

      if (draggingRef.current && lastPointerRef.current) {
        const dx = e.clientX - lastPointerRef.current.x;
        const dy = e.clientY - lastPointerRef.current.y;
        targetRyRef.current += dx * 0.008;
        targetRxRef.current -= dy * 0.008;
        // Clamp X rotation so the ball doesn't flip upside-down.
        targetRxRef.current = Math.max(-1.2, Math.min(1.2, targetRxRef.current));
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
        idleStartRef.current = performance.now();
      } else {
        // Cursor-follow: distance from center drives rotation velocity.
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const nx = (e.clientX - cx) / (rect.width / 2);
        const ny = (e.clientY - cy) / (rect.height / 2);
        // Cursor right => rotate Y positively (right side comes forward).
        targetRyRef.current += nx * 0.012;
        targetRxRef.current -= ny * 0.012;
        targetRxRef.current = Math.max(-1.2, Math.min(1.2, targetRxRef.current));
        idleStartRef.current = performance.now();
      }
    },
    [reducedMotion],
  );

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (reducedMotion) return;
    // Only drag when pressed on the sphere surface itself, not on item chips.
    const target = e.target as HTMLElement;
    if (target.closest("[data-yarn-item]")) return;
    draggingRef.current = true;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }, [reducedMotion]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    draggingRef.current = false;
    lastPointerRef.current = null;
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
  }, []);

  const activate = useCallback(
    (item: YarnItem) => {
      item.onSelect();
      if (!item.keepOpen) onOpenChange(false);
    },
    [onOpenChange],
  );

  const sphereTransform = `rotateX(${(-rxRef.current * 180) / Math.PI}deg) rotateY(${
    (ryRef.current * 180) / Math.PI
  }deg)`;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          aria-describedby={undefined}
          className="max-w-[min(94vw,560px)] border-border/60 bg-card/95 p-0 backdrop-blur-md sm:max-w-[560px]"
        >
          {/* visually-hidden title for a11y */}
          <h2 className="sr-only">{t.menu.title}</h2>

          {reducedMotion ? (
            <FlatGrid items={items} onActivate={activate} hint={t.menu.description} />
          ) : (
            <div className="relative flex h-[520px] flex-col items-center justify-center px-6 pb-6 pt-10 select-none">
              <p className="absolute left-0 right-0 top-3 text-center text-xs text-muted-foreground">
                {t.menu.dragHint}
              </p>

              <div
                ref={sceneRef}
                className="yarn-scene relative"
                style={{ width: SCENE_SIZE, height: SCENE_SIZE, perspective: `${PERSPECTIVE}px` }}
                onPointerMove={handlePointerMove}
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
              >
                {/* Sphere body — hand-drawn SVG yarn ball, rotated with the scene. */}
                <div
                  aria-hidden
                  className="yarn-sphere absolute"
                  style={{
                    width: SPHERE_RADIUS * 2,
                    height: SPHERE_RADIUS * 2,
                    left: SCENE_SIZE / 2 - SPHERE_RADIUS,
                    top: SCENE_SIZE / 2 - SPHERE_RADIUS,
                    transform: sphereTransform,
                  }}
                >
                  <YarnBallSphere size={SPHERE_RADIUS * 2} rxRef={rxRef} ryRef={ryRef} />
                </div>

                {/* Items, projected to 2D screen positions */}
                {items.map((item, i) => {
                  const v = positions[i];
                  const r = rotate(v, rxRef.current, ryRef.current);
                  // Camera looks down +Z; items with z>0 are on the front.
                  const front = r.z > -0.1;
                  // Perspective projection roughly matching the CSS perspective.
                  const scale = PERSPECTIVE / (PERSPECTIVE - r.z * SPHERE_RADIUS);
                  const px = SCENE_SIZE / 2 + r.x * SPHERE_RADIUS * scale;
                  const py = SCENE_SIZE / 2 - r.y * SPHERE_RADIUS * scale;
                  // Front-most item gets a highlight glow.
                  const frontness = (r.z + 1) / 2; // 0..1
                  const opacity = front ? 0.55 + frontness * 0.45 : 0;
                  const itemScale = (front ? 0.75 + frontness * 0.45 : 0.6) * (scale * 0.8 + 0.2);
                  const isFrontMost = front && frontness > 0.92;

                  return (
                    <button
                      key={item.id}
                      data-yarn-item
                      type="button"
                      aria-label={item.label}
                      onClick={() => front && activate(item)}
                      tabIndex={front ? 0 : -1}
                      className={cn(
                        "yarn-item-inner absolute flex items-center gap-1.5 rounded-full border border-border/70 bg-card/95 px-3 py-1.5 text-xs font-medium text-foreground shadow-[var(--shadow-soft)] backdrop-blur-sm transition-[box-shadow,border-color] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        front ? "cursor-pointer" : "pointer-events-none",
                        isFrontMost &&
                          "border-primary/70 bg-primary text-primary-foreground shadow-[0_8px_24px_-6px_oklch(0.6_0.15_25/0.45)]",
                      )}
                      style={{
                        left: px,
                        top: py,
                        transform: `translate(-50%, -50%) scale(${itemScale.toFixed(3)})`,
                        opacity,
                        zIndex: Math.round((r.z + 1) * 500),
                        transitionDuration: "120ms",
                      }}
                    >
                      <span className="shrink-0">{item.icon}</span>
                      <span className="whitespace-nowrap">{item.label}</span>
                      {item.badge ? (
                        <span className="ml-0.5 rounded bg-muted px-1 text-[10px] font-semibold text-muted-foreground">
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Sparkles className="h-3 w-3" />
                {t.menu.description}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Language picker (small popover-style dialog) */}
      <Dialog open={langPickerOpen} onOpenChange={setLangPickerOpen}>
        <DialogContent className="max-w-xs">
          <h3 className="mb-2 font-display text-lg font-semibold">{t.topbar.language}</h3>
          <div className="flex flex-col gap-1">
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  setLang(l.id as Language);
                  setLangPickerOpen(false);
                }}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-accent",
                  l.id === lang && "bg-accent font-semibold",
                )}
              >
                <span className="w-8 text-xs font-semibold text-muted-foreground">{l.abbr}</span>
                <span>{l.label}</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* About */}
      <AlertDialog open={aboutOpen} onOpenChange={setAboutOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.menu.aboutTitle}</AlertDialogTitle>
            <AlertDialogDescription>{t.menu.aboutBody}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.text.cancel}</AlertDialogCancel>
            <AlertDialogAction>OK</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

interface FlatGridProps {
  items: YarnItem[];
  onActivate: (item: YarnItem) => void;
  hint: string;
}

/** Reduced-motion fallback: a plain grid of buttons inside the same dialog. */
function FlatGrid({ items, onActivate, hint }: FlatGridProps) {
  return (
    <div className="p-6">
      <p className="mb-4 text-sm text-muted-foreground">{hint}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {items.map((item) => (
          <Button
            key={item.id}
            variant="outline"
            onClick={() => onActivate(item)}
            className="h-auto justify-start gap-2 rounded-xl px-3 py-3 text-left"
          >
            <span className="shrink-0">{item.icon}</span>
            <span className="truncate text-xs">{item.label}</span>
            {item.badge ? (
              <span className="ml-auto rounded bg-muted px-1.5 text-[10px] font-semibold text-muted-foreground">
                {item.badge}
              </span>
            ) : null}
          </Button>
        ))}
      </div>
    </div>
  );
}
