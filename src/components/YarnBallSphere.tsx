/**
 * Real 3D yarn ball, rendered with three.js via @react-three/fiber.
 *
 * The "ball of wool" look is built from a long procedurally-wound yarn strand:
 * a single TubeGeometry traced along a curve that spirals around a sphere with
 * fast longitude rotation and a slow latitude oscillation. A second strand
 * with a different phase adds the cross-wound feel. A solid inner sphere hides
 * any gaps between windings.
 *
 * Rotation is driven externally — the parent passes `rx` / `ry` (radians) and
 * the scene group's rotation is updated every frame so it stays in lockstep
 * with the menu chips that orbit it as HTML.
 */

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface Props {
  size?: number;
  rxRef: { current: number };
  ryRef: { current: number };
}

const SPHERE_RADIUS = 1; // world units; pixel size is set on the <Canvas>

/**
 * A curve that walks around the sphere `windsLong` times longitudinally
 * while sweeping latitude back and forth `windsLat` times. The result is the
 * familiar "ball of yarn" winding pattern — many threads stacked at slightly
 * different angles cover the whole sphere.
 */
class YarnWindCurve extends THREE.Curve<THREE.Vector3> {
  constructor(
    private readonly radius: number,
    private readonly windsLong: number,
    private readonly windsLat: number,
    private readonly phase: number,
    private readonly latPhase: number,
  ) {
    super();
  }

  getPoint(t: number, target = new THREE.Vector3()): THREE.Vector3 {
    // Latitude oscillates from pole to pole; cosine gives a smooth turnaround.
    const phi = Math.acos(Math.cos(t * Math.PI * this.windsLat + this.latPhase));
    const theta = t * Math.PI * 2 * this.windsLong + this.phase;
    const sinPhi = Math.sin(phi);
    target.set(
      this.radius * sinPhi * Math.cos(theta),
      this.radius * Math.cos(phi),
      this.radius * sinPhi * Math.sin(theta),
    );
    return target;
  }
}

interface StrandProps {
  radius: number;
  windsLong: number;
  windsLat: number;
  phase: number;
  latPhase: number;
  tubeRadius: number;
  color: string;
  roughness?: number;
}

function Strand({
  radius,
  windsLong,
  windsLat,
  phase,
  latPhase,
  tubeRadius,
  color,
  roughness = 0.95,
}: StrandProps) {
  const geometry = useMemo(() => {
    const curve = new YarnWindCurve(radius, windsLong, windsLat, phase, latPhase);
    return new THREE.TubeGeometry(curve, 1400, tubeRadius, 6, false);
  }, [radius, windsLong, windsLat, phase, latPhase, tubeRadius]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={color} roughness={roughness} metalness={0} />
    </mesh>
  );
}

interface SceneProps {
  rxRef: { current: number };
  ryRef: { current: number };
  colors: { base: string; strandA: string; strandB: string; strandC: string };
}

function YarnScene({ rxRef, ryRef, colors }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    g.rotation.x = -rxRef.current;
    g.rotation.y = ryRef.current;
  });

  return (
    <group ref={groupRef}>
      {/* Inner sphere fills any gaps between the windings so we never see
          through the ball to the dialog background. */}
      <mesh>
        <sphereGeometry args={[SPHERE_RADIUS * 0.97, 48, 48]} />
        <meshStandardMaterial color={colors.base} roughness={0.95} metalness={0} />
      </mesh>

      {/* Main wound strand */}
      <Strand
        radius={SPHERE_RADIUS}
        windsLong={70}
        windsLat={3}
        phase={0}
        latPhase={0}
        tubeRadius={SPHERE_RADIUS * 0.025}
        color={colors.strandA}
      />

      {/* Cross-wound strand, different phase + tilt */}
      <Strand
        radius={SPHERE_RADIUS * 1.005}
        windsLong={60}
        windsLat={4}
        phase={Math.PI * 0.7}
        latPhase={Math.PI * 0.5}
        tubeRadius={SPHERE_RADIUS * 0.022}
        color={colors.strandB}
      />

      {/* Sparser accent strand */}
      <Strand
        radius={SPHERE_RADIUS * 1.01}
        windsLong={45}
        windsLat={5}
        phase={Math.PI * 1.3}
        latPhase={Math.PI * 0.25}
        tubeRadius={SPHERE_RADIUS * 0.018}
        color={colors.strandC}
      />

      {/* Lights — warm key from upper-left, cool fill, gentle ambient. */}
      <ambientLight intensity={0.55} color="#fff1de" />
      <directionalLight position={[-3, 4, 3]} intensity={1.4} color="#fff1d6" />
      <directionalLight position={[3, -2, -2]} intensity={0.35} color="#cfdcff" />
    </group>
  );
}

/**
 * Read the warm wool colors from the closest CSS context. We sample the body
 * computed style so light/dark theme is automatic. SSR-safe: returns sensible
 * defaults when window is undefined.
 */
function useThemeColors() {
  return useMemo(() => {
    if (typeof window === "undefined") {
      return {
        base: "#c98a6a",
        strandA: "#a85d3e",
        strandB: "#c97a55",
        strandC: "#8a4a32",
      };
    }
    const style = getComputedStyle(document.body);
    const get = (name: string, fallback: string) =>
      style.getPropertyValue(name).trim() || fallback;
    return {
      base: get("--yarn-mid", "#c98a6a"),
      strandA: get("--yarn-strand-a", "#a85d3e"),
      strandB: get("--yarn-strand-b", "#c97a55"),
      strandC: get("--yarn-strand-c", "#8a4a32"),
    };
    // Re-evaluated on every mount, which is enough for our use (the menu
    // remounts when it reopens).
  }, []);
}

export function YarnBallSphere({ size = 330, rxRef, ryRef }: Props) {
  const colors = useThemeColors();

  return (
    <div
      style={{
        width: size,
        height: size,
        // The ground shadow lives in CSS so we don't need a real shadow plane.
        filter: "drop-shadow(0 22px 26px rgba(40, 18, 8, 0.35))",
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 3], fov: 35 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        style={{ width: "100%", height: "100%", background: "transparent" }}
      >
        <YarnScene rxRef={rxRef} ryRef={ryRef} colors={colors} />
      </Canvas>
    </div>
  );
}
