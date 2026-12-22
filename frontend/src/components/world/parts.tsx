import { useMemo } from "react";
import * as THREE from "three";
import type { Vec3 } from "@/lib/stage";
import { glow } from "./textures";

export function Box({ at, size, color, roughness = 0.6 }: { at: Vec3; size: Vec3; color: string; roughness?: number }) {
  return (
    <mesh position={at} receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

export const Brass = () => <meshStandardMaterial color="#b98a45" metalness={0.95} roughness={0.28} />;

let glowTexture: THREE.Texture | undefined;
export const getGlow = () => (glowTexture ??= glow());

export function Glow({ at, size, opacity }: { at: Vec3; size: number; opacity: number }) {
  return (
    <sprite position={at} scale={size}>
      <spriteMaterial map={getGlow()} color="#ffae57" opacity={opacity} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
}

type Spot = { at: Vec3; turn?: number; scale?: number };

export function Instances({ geometry, spots, shadows = true, children }: {
  geometry: THREE.BufferGeometry; spots: Spot[]; shadows?: boolean; children: React.ReactNode;
}) {
  const place = useMemo(
    () => (mesh: THREE.InstancedMesh | null) => {
      if (!mesh) return;
      const dummy = new THREE.Object3D();
      spots.forEach(({ at, turn = 0, scale = 1 }, i) => {
        dummy.position.set(...at);
        dummy.rotation.y = turn;
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    },
    [spots],
  );
  return (
    <instancedMesh ref={place} args={[geometry, undefined, spots.length]} castShadow={shadows} receiveShadow>
      {children}
    </instancedMesh>
  );
}
