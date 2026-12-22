import { MeshReflectorMaterial } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { stage, track } from "@/lib/stage";
import { facadeGeometry, shrubGeometry } from "./geometry";
import { Box, Brass, Glow } from "./parts";
import { brick, paving, seeded, sign } from "./textures";

const PAINT = "#1f2d2b";

function DoorLeaf({ side }: { side: 1 | -1 }) {
  const hinge = useRef<THREE.Group>(null);
  useFrame(() => {
    if (hinge.current) hinge.current.rotation.y = side * track([[0.12, 0], [0.62, 1.75]], stage.t);
  });
  // The leaf is drawn from its hinge towards the middle of the doorway
  const x = (n: number) => -side * n;
  return (
    <group ref={hinge} position={[side * 1.28, 0, 0]}>
      <Box at={[x(0.09), 1.52, 0]} size={[0.17, 3.02, 0.07]} color={PAINT} />
      <Box at={[x(1.17), 1.52, 0]} size={[0.17, 3.02, 0.07]} color={PAINT} />
      <Box at={[x(0.63), 0.42, 0]} size={[0.92, 0.82, 0.055]} color={PAINT} />
      <Box at={[x(0.63), 0.43, 0]} size={[0.68, 0.54, 0.08]} color="#263733" />
      <Box at={[x(0.63), 2.95, 0]} size={[0.92, 0.16, 0.07]} color={PAINT} />
      <Box at={[x(0.63), 1.9, 0]} size={[0.92, 0.035, 0.05]} color={PAINT} />
      <Box at={[x(0.63), 1.85, 0]} size={[0.03, 2.05, 0.05]} color={PAINT} />
      <Glass at={[x(0.63), 1.85]} size={[0.92, 2.05]} />
      {[0.07, -0.07].map((z) => (
        <mesh key={z} position={[x(1.17), 1.35, z]}>
          <capsuleGeometry args={[0.016, 0.5, 6, 12]} />
          <Brass />
        </mesh>
      ))}
    </group>
  );
}

function Glass({ at, size }: { at: [number, number]; size: [number, number] }) {
  return (
    <mesh position={[at[0], at[1], 0]}>
      <planeGeometry args={size} />
      <meshStandardMaterial
        color="#ffdca8" transparent opacity={0.1} roughness={0.05} metalness={0.4} side={THREE.DoubleSide} depthWrite={false}
      />
    </mesh>
  );
}

function ShopWindow({ x }: { x: number }) {
  return (
    <group position={[x, 1.95, 0]}>
      <Glass at={[0, 0]} size={[3.2, 2.3]} />
      {[-1.6, -0.53, 0.53, 1.6].map((m) => <Box key={m} at={[m, 0, 0.02]} size={[0.07, 2.36, 0.12]} color={PAINT} />)}
      {[-1.17, 0.6, 1.17].map((m) => <Box key={m} at={[0, m, 0.02]} size={[3.3, 0.07, 0.12]} color={PAINT} />)}
      <Box at={[0, -1.22, 0.22]} size={[3.5, 0.08, 0.3]} color="#263733" />
    </group>
  );
}

function Lantern({ x }: { x: number }) {
  return (
    <group position={[x, 2.45, 0.42]}>
      <Box at={[0, 0.24, -0.12]} size={[0.04, 0.04, 0.3]} color="#15181a" />
      <mesh position={[0, 0.19, 0]}><coneGeometry args={[0.13, 0.12, 4]} /><meshStandardMaterial color="#15181a" metalness={0.6} roughness={0.5} /></mesh>
      <mesh><cylinderGeometry args={[0.085, 0.06, 0.28, 4]} /><meshStandardMaterial color="#ffcf87" emissive="#ff9d3c" emissiveIntensity={2.2} /></mesh>
      <Glow at={[0, 0, 0.1]} size={1.5} opacity={0.5} />
      <pointLight color="#ffa34d" intensity={5} distance={6} decay={1.8} position={[0, 0, 0.35]} />
    </group>
  );
}

function Planter({ x, foliage }: { x: number; foliage: THREE.BufferGeometry }) {
  return (
    <group position={[x, 0, 0.75]}>
      <Box at={[0, 0.27, 0]} size={[0.52, 0.54, 0.52]} color="#2a2c2e" />
      <mesh geometry={foliage} position={[0, 0.84, 0]}><meshStandardMaterial color="#3f5a3c" roughness={0.8} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.8, 0]}><sphereGeometry args={[0.25, 16, 12]} /><meshStandardMaterial color="#16210f" /></mesh>
    </group>
  );
}

export default function Entrance({ font, reflections }: { font: string; reflections: boolean }) {
  const group = useRef<THREE.Group>(null);
  const street = useRef<THREE.Group>(null);
  const assets = useMemo(() => {
    const bricks = brick();
    bricks.repeat.set(0.5, 0.5);
    const slabs = paving();
    slabs.repeat.set(14, 7);
    return { bricks, slabs, name: sign(font), wall: facadeGeometry(), foliage: shrubGeometry(seeded(23)) };
  }, [font]);

  useFrame(() => {
    // Nothing outside is in view once the camera is through the door
    if (street.current) street.current.visible = stage.t < 1.05;
    if (group.current) group.current.visible = stage.t < 4 || stage.t >= 5;
  });

  return (
    <group ref={group}>
      <DoorLeaf side={1} />
      <DoorLeaf side={-1} />
      <mesh geometry={assets.wall}><meshStandardMaterial map={assets.bricks} roughness={0.92} /></mesh>
      <ShopWindow x={3.7} />
      <ShopWindow x={-3.7} />
      <group ref={street}>
        <Box at={[0, 3.62, 0.2]} size={[11.6, 0.82, 0.2]} color={PAINT} />
        <Box at={[0, 4.08, 0.27]} size={[11.9, 0.1, 0.38]} color="#263733" />
        <Box at={[0, 3.2, 0.24]} size={[11.6, 0.06, 0.28]} color="#263733" />
        {[-5.55, -1.72, 1.72, 5.55].map((x) => <Box key={x} at={[x, 1.6, 0.19]} size={[0.34, 3.2, 0.12]} color={PAINT} />)}
        <mesh position={[0, 3.62, 0.31]}>
          <planeGeometry args={[3.7, 0.69]} />
          <meshStandardMaterial color="#c79a4e" emissive="#ffb55c" emissiveIntensity={0.75} alphaMap={assets.name} transparent metalness={0.6} roughness={0.35} />
        </mesh>
        <Lantern x={1.72} />
        <Lantern x={-1.72} />
        <Planter x={-1.9} foliage={assets.foliage} />
        <Planter x={1.9} foliage={assets.foliage} />
        <Box at={[0, 0.03, 0.75]} size={[3, 0.06, 1.2]} color="#33373a" />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 11]}>
          <planeGeometry args={[44, 22]} />
          {reflections ? (
            <MeshReflectorMaterial
              map={assets.slabs} color="#a9b4c0" resolution={512} blur={[280, 90]} mixBlur={1.1} mixStrength={14} mirror={0.6} roughness={0.7} metalness={0.25}
              depthScale={0.6} minDepthThreshold={0.3} maxDepthThreshold={1.2}
            />
          ) : (
            <meshStandardMaterial map={assets.slabs} color="#8c97a3" roughness={0.35} metalness={0.25} />
          )}
        </mesh>
      </group>
    </group>
  );
}
