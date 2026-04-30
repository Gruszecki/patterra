/**
 * Hand-drawn, cozy 3D-looking yarn ball, rendered as inline SVG.
 *
 * The illustration is a stack of:
 *   1. a warm radial base fill (the wool color),
 *   2. many elliptical-arc "strand" paths in two crossing bundles,
 *   3. a few extra darker shadow strands and lighter highlight strands,
 *   4. a soft inner rim shadow + specular highlight,
 *   5. a tiny loose yarn end curling off the top.
 *
 * Every stroke goes through a shared feTurbulence/feDisplacementMap "wobble"
 * filter so lines look hand-sketched. Strand geometry is generated once at
 * module load with a deterministic PRNG so the ball looks organic but doesn't
 * re-jitter every render.
 */

import { useId } from "react";

const VIEW = 200; // viewBox size — square
const CENTER = VIEW / 2;
const RADIUS = 92; // sphere radius inside viewBox

// --- deterministic PRNG so the strands look hand-drawn but stable ---------
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Strand {
  d: string;
  width: number;
  shade: number; // 0..1, drives stroke color picking
  opacity: number;
}

/**
 * Build an elliptical-arc strand path that visually wraps around the sphere.
 * `t` is the strand position in its bundle (0..1), `tilt` rotates the whole
 * bundle, and `bundleAxis` ("major"/"minor") chooses which axis varies.
 */
function buildStrand(
  rng: () => number,
  t: number,
  tilt: number,
  rxBase: number,
): Strand {
  // Strand minor radius shrinks as we move away from the equator of the bundle,
  // exactly like lines of longitude on a sphere viewed from the side.
  const offset = (t - 0.5) * 2; // -1..1
  const ry = RADIUS - 1; // major axis ~ sphere radius
  const rx = Math.max(2, rxBase * Math.sqrt(Math.max(0, 1 - offset * offset)));

  // Small jitter so two strands at the same t aren't identical.
  const jitterRx = rx + (rng() - 0.5) * 3;
  const jitterRy = ry + (rng() - 0.5) * 2;
  const jitterTilt = tilt + (rng() - 0.5) * 4;

  // Endpoints: top and bottom of the ellipse, then arc all the way round.
  // We draw two arcs so the full ellipse is one closed-ish path.
  const x1 = CENTER;
  const y1 = CENTER - jitterRy;
  const x2 = CENTER;
  const y2 = CENTER + jitterRy;
  const d =
    `M ${x1.toFixed(2)} ${y1.toFixed(2)} ` +
    `A ${jitterRx.toFixed(2)} ${jitterRy.toFixed(2)} ${jitterTilt.toFixed(2)} 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} ` +
    `A ${jitterRx.toFixed(2)} ${jitterRy.toFixed(2)} ${jitterTilt.toFixed(2)} 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;

  return {
    d,
    width: 2.6 + rng() * 1.2,
    shade: rng(),
    opacity: 0.78 + rng() * 0.2,
  };
}

interface Bundle {
  strands: Strand[];
}

function buildBundle(seed: number, count: number, tilt: number, rxBase: number): Bundle {
  const rng = mulberry32(seed);
  const strands: Strand[] = [];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    strands.push(buildStrand(rng, t, tilt, rxBase));
  }
  return { strands };
}

// Two main crossing bundles, plus a third sparser diagonal bundle.
const BUNDLE_A = buildBundle(11, 14, -22, RADIUS); // tilted left
const BUNDLE_B = buildBundle(29, 14, 28, RADIUS * 0.96); // tilted right
const BUNDLE_C = buildBundle(53, 8, 70, RADIUS * 0.7); // near-horizontal accents

interface Props {
  size?: number;
  /** When true, render a simplified version (for the small TopBar button). */
  compact?: boolean;
  className?: string;
}

export function YarnBallSphere({ size = 330, compact = false, className }: Props) {
  // Unique IDs per render so multiple sphere instances don't collide.
  // Deterministic across SSR/client by deriving from a stable counter:
  // we use a module-level counter for the filter id.
  const uid = useUid();
  const wobbleId = `yarn-wobble-${uid}`;
  const baseId = `yarn-base-${uid}`;
  const rimId = `yarn-rim-${uid}`;
  const specId = `yarn-spec-${uid}`;
  const grainId = `yarn-grain-${uid}`;
  const clipId = `yarn-clip-${uid}`;

  return (
    <svg
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      width={size}
      height={size}
      className={className}
      role="img"
      aria-hidden
    >
      <defs>
        {/* Hand-drawn jitter applied to every stroke */}
        <filter id={wobbleId} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed="3"
            result="noise"
          />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={compact ? 0.6 : 1.4} />
        </filter>

        {/* Warm wool base — radial highlight upper-left, deeper edge */}
        <radialGradient id={baseId} cx="32%" cy="28%" r="78%">
          <stop offset="0%" stopColor="var(--yarn-light)" />
          <stop offset="55%" stopColor="var(--yarn-mid)" />
          <stop offset="100%" stopColor="var(--yarn-dark)" />
        </radialGradient>

        {/* Soft inner rim shadow — keeps the silhouette reading as a sphere */}
        <radialGradient id={rimId} cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor="oklch(0 0 0 / 0)" />
          <stop offset="100%" stopColor="oklch(0.2 0.03 25 / 0.45)" />
        </radialGradient>

        {/* Specular highlight blob */}
        <radialGradient id={specId} cx="32%" cy="24%" r="28%">
          <stop offset="0%" stopColor="var(--yarn-highlight)" stopOpacity="0.85" />
          <stop offset="100%" stopColor="var(--yarn-highlight)" stopOpacity="0" />
        </radialGradient>

        {/* Paper grain overlay */}
        <filter id={grainId}>
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="7" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.07 0"
          />
        </filter>

        {/* Clip everything to the sphere circle */}
        <clipPath id={clipId}>
          <circle cx={CENTER} cy={CENTER} r={RADIUS} />
        </clipPath>
      </defs>

      {/* Ambient drop shadow under the ball */}
      <ellipse
        cx={CENTER}
        cy={CENTER + RADIUS - 4}
        rx={RADIUS * 0.85}
        ry={RADIUS * 0.18}
        fill="oklch(0.25 0.04 25 / 0.3)"
        filter="blur(6px)"
      />

      <g clipPath={`url(#${clipId})`}>
        {/* Base wool fill */}
        <circle cx={CENTER} cy={CENTER} r={RADIUS} fill={`url(#${baseId})`} />

        {/* Bundle A: main wrap, tilted left */}
        <g
          stroke="var(--yarn-strand-a)"
          fill="none"
          strokeLinecap="round"
          filter={compact ? undefined : `url(#${wobbleId})`}
        >
          {BUNDLE_A.strands.map((s, i) => (
            <path
              key={`a${i}`}
              d={s.d}
              strokeWidth={s.width}
              opacity={s.opacity}
              stroke={
                s.shade > 0.6 ? "var(--yarn-strand-a-light)" : "var(--yarn-strand-a)"
              }
            />
          ))}
        </g>

        {/* Bundle B: cross wrap, tilted right */}
        <g
          stroke="var(--yarn-strand-b)"
          fill="none"
          strokeLinecap="round"
          filter={compact ? undefined : `url(#${wobbleId})`}
        >
          {BUNDLE_B.strands.map((s, i) => (
            <path
              key={`b${i}`}
              d={s.d}
              strokeWidth={s.width * 0.85}
              opacity={s.opacity * 0.9}
              stroke={
                s.shade > 0.55 ? "var(--yarn-strand-b-light)" : "var(--yarn-strand-b)"
              }
            />
          ))}
        </g>

        {/* Bundle C: sparse accent strands */}
        {!compact && (
          <g
            stroke="var(--yarn-strand-c)"
            fill="none"
            strokeLinecap="round"
            filter={`url(#${wobbleId})`}
            opacity="0.55"
          >
            {BUNDLE_C.strands.map((s, i) => (
              <path key={`c${i}`} d={s.d} strokeWidth={s.width * 0.7} />
            ))}
          </g>
        )}

        {/* Lower-right shadow tucked between strands */}
        <ellipse
          cx={CENTER + RADIUS * 0.35}
          cy={CENTER + RADIUS * 0.4}
          rx={RADIUS * 0.7}
          ry={RADIUS * 0.5}
          fill="oklch(0.25 0.05 25 / 0.18)"
          style={{ mixBlendMode: "multiply" }}
        />

        {/* Specular highlight blob */}
        <ellipse
          cx={CENTER - RADIUS * 0.32}
          cy={CENTER - RADIUS * 0.38}
          rx={RADIUS * 0.45}
          ry={RADIUS * 0.32}
          fill={`url(#${specId})`}
        />

        {/* Inner rim shadow */}
        <circle cx={CENTER} cy={CENTER} r={RADIUS} fill={`url(#${rimId})`} />

        {/* Paper grain (very subtle) */}
        {!compact && (
          <rect width={VIEW} height={VIEW} filter={`url(#${grainId})`} opacity="0.6" />
        )}
      </g>

      {/* Sphere outline — soft pencil edge */}
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RADIUS}
        fill="none"
        stroke="var(--yarn-outline)"
        strokeWidth="1.2"
        opacity="0.35"
        filter={compact ? undefined : `url(#${wobbleId})`}
      />

      {/* Loose yarn end curling off the top-right */}
      {!compact && (
        <path
          d={`M ${CENTER + RADIUS * 0.55} ${CENTER - RADIUS * 0.78}
              C ${CENTER + RADIUS * 0.85} ${CENTER - RADIUS * 1.05},
                ${CENTER + RADIUS * 1.1} ${CENTER - RADIUS * 0.7},
                ${CENTER + RADIUS * 0.95} ${CENTER - RADIUS * 0.45}`}
          fill="none"
          stroke="var(--yarn-strand-a)"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.85"
          filter={`url(#${wobbleId})`}
        />
      )}
    </svg>
  );
}

// --- tiny stable per-instance id (avoids extra deps) ----------------------
function useUid(): string {
  // useId gives us an SSR-stable unique id; strip colons for safe URL ref use.
  return useId().replace(/:/g, "");
}
