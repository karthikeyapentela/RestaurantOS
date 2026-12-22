"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useRef } from "react";
import type { Mesh } from "three";

function Plate() {
  const ref = useRef<Mesh>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.4;
  });
  return (
    <Float speed={2} rotationIntensity={0.4} floatIntensity={0.8}>
      <mesh ref={ref} rotation={[0.5, 0, 0]}>
        <torusGeometry args={[1.2, 0.35, 48, 96]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.6} roughness={0.25} />
      </mesh>
    </Float>
  );
}

export default function HeroScene() {
  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 3, 3]} intensity={1.2} />
      <Plate />
      <pointLight position={[-3, -2, 2]} intensity={20} color="#fb923c" />
    </Canvas>
  );
}
