"use client";

import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";
import { stage, track, trackVec, type Vec3 } from "@/lib/stage";
import DiningRoom from "./DiningRoom";
import Entrance from "./Entrance";

const POSITION: [number, Vec3][] = [
  [0, [0, 1.75, 11.5]], [0.62, [0, 1.75, 4]], [1, [0, 1.7, -0.4]],
  [1.25, [0.5, 1.6, -2.4]], [1.5, [-0.4, 1.6, -5.6]], [1.75, [0, 1.65, -9.4]], [2, [0, 1.75, -12.2]],
  [2.5, [0, 2.6, -2.4]], [3, [0, 3.1, -1.2]], [3.8, [0, 3.1, -1.2]],
  [4.15, [0, 17.5, -4.5]], [4.85, [0, 17.5, -5.2]],
  [5.12, [-1.5, 1.72, -5.7]], [6, [-1.85, 1.42, -6.2]], [6.9, [-1.95, 1.5, -6.35]],
  [7.1, [0, 1.5, -1.4]], [9, [0, 1.6, -3]],
];
const LOOK: [number, Vec3][] = [
  [0, [0, 2.15, 0]], [0.62, [0, 1.9, -4]], [1, [0, 1.5, -9]],
  [1.25, [-2, 1.05, -7]], [1.5, [2, 1.1, -10.5]], [1.75, [0, 1.6, -18]], [2, [0, 2.1, -18]],
  [2.5, [0, 1.7, -14]], [3, [0, 1.5, -13]], [3.8, [0, 1.5, -13]],
  [4.15, [0, 0, -9]], [4.85, [0, 0, -9.2]],
  [5.12, [-2.75, 0.85, -7.1]], [6, [-2.72, 0.8, -7.08]], [6.9, [-2.72, 0.8, -7.08]],
  [7.1, [0, 1.65, -12]], [9, [0, 1.65, -14]],
];
/** How far the subject sits right of centre on wide screens, as a share of the view, to leave room for text. */
const SHIFT: [number, number][] = [[0, 0.17], [0.6, 0.05], [1, 0.1], [2.9, 0.1], [3.9, 0.18], [4.9, 0.24], [5.2, 0.2], [6.9, 0.2], [7.1, 0]];

const DUSK = new THREE.Color("#16233a");
const INDOORS = new THREE.Color("#120f0d");

function Director({ still }: { still: boolean }) {
  const look = useRef(new THREE.Vector3(0, 2.15, 0));
  const ready = useRef(false);
  const fill = useRef<THREE.HemisphereLight>(null);

  useFrame(({ camera, size, scene }, dt) => {
    const { t } = stage;
    const cam = camera as THREE.PerspectiveCamera;
    const wide = size.width > size.height * 1.15;
    const position = new THREE.Vector3(...trackVec(POSITION, t));
    const target = new THREE.Vector3(...trackVec(LOOK, t));
    // Portrait screens see less width, so stand further back outside and higher over the floor plan
    if (!wide) {
      position.z += track([[0, 5], [0.6, 0]], t);
      position.y += track([[3.9, 0], [4.15, 5], [4.85, 5], [5.1, 0]], t);
    }
    const ease = still || !ready.current ? 1 : 1 - Math.exp(-5 * Math.min(dt, 0.05));
    ready.current = true;
    cam.position.lerp(position, ease);
    look.current.lerp(target, ease);
    cam.lookAt(look.current);
    cam.fov = wide ? 42 : 52;
    const { width: w, height: h } = size;
    const shift = wide ? track(SHIFT, t) : 0;
    cam.setViewOffset(w, h, -shift * w, wide ? 0 : h * track([[0, 0.06], [1, 0.12], [3, 0.12]], t), w, h);

    const inside = track([[0.45, 0], [0.95, 1]], t);
    (scene.background as THREE.Color).lerpColors(DUSK, INDOORS, inside);
    scene.fog?.color.copy(scene.background as THREE.Color);
    if (fill.current) {
      const dark = track([[0.8, 0], [1.15, 1], [2.1, 1], [2.7, 0]], t);
      fill.current.intensity = 0.55 + dark * 0.75;
      fill.current.color.set("#ffd9b0").lerp(new THREE.Color("#7f9cc4"), Math.max(dark, 1 - inside));
    }
  });
  return <hemisphereLight ref={fill} groundColor="#1a1512" />;
}

export default function World({ active, still, lite, onReady }: { active: boolean; still: boolean; lite: boolean; onReady: () => void }) {
  const [dpr, setDpr] = useState(lite ? 1.25 : 1.5);
  const [font] = useState(() => getComputedStyle(document.body).getPropertyValue("--font-display") || "serif");
  return (
    <Canvas
      aria-hidden
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 42, near: 0.05, far: 60, position: [0, 1.75, 11.5] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      shadows={lite ? false : { type: THREE.PCFShadowMap, autoUpdate: false, needsUpdate: true }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.35;
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
    >
      <color attach="background" args={["#111a26"]} />
      <fog attach="fog" args={["#111a26", 18, 60]} />
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Director still={still} />
      <directionalLight position={[-6, 9, 12]} intensity={0.9} color="#9fb8dc" />
      <Entrance font={font} reflections={!lite} />
      <DiningRoom shadows={!lite} />
      <Environment frames={1} resolution={128} environmentIntensity={0.3}>
        <Lightformer intensity={2.2} color="#ffb870" position={[0, 4, -4]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer intensity={1.4} color="#ffc98c" position={[-5, 1.5, 0]} rotation-y={Math.PI / 2} scale={[6, 1.2, 1]} />
        <Lightformer intensity={0.9} color="#8fa9cf" position={[0, 2, 7]} rotation-y={Math.PI} scale={[8, 3, 1]} />
      </Environment>
    </Canvas>
  );
}
