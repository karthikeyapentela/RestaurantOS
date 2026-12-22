import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const at = (g: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) =>
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));

const lathe = (points: [number, number][], segments = 40) =>
  new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments);

/** Bentwood chair facing -z, origin on the floor. */
export function chairGeometry() {
  const leg = (x: number, z: number) =>
    at(new THREE.CylinderGeometry(0.018, 0.014, 0.46, 8), x, 0.23, z, z * 0.25, 0, -x * 0.25);
  const back = new THREE.TorusGeometry(0.2, 0.017, 8, 24, Math.PI);
  return mergeGeometries([
    leg(-0.17, -0.17), leg(0.17, -0.17), leg(-0.17, 0.17), leg(0.17, 0.17),
    at(new THREE.TorusGeometry(0.17, 0.009, 6, 24), 0, 0.2, 0, Math.PI / 2),
    at(new THREE.CylinderGeometry(0.225, 0.22, 0.03, 28), 0, 0.46, 0),
    at(back, 0, 0.72, 0.235, 0.12),
    at(new THREE.CylinderGeometry(0.017, 0.017, 0.27, 8), -0.2, 0.59, 0.21, 0.12),
    at(new THREE.CylinderGeometry(0.017, 0.017, 0.27, 8), 0.2, 0.59, 0.21, 0.12),
    ...[-0.1, 0, 0.1].map((x) =>
      at(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), x, 0.67, 0.222, 0.12),
    ),
  ]);
}

export const cushionGeometry = () =>
  lathe([[0, 0.51], [0.15, 0.508], [0.2, 0.495], [0.212, 0.475]], 28);

export function tableGeometry() {
  return mergeGeometries([
    lathe([[0, 0.74], [0.78, 0.74], [0.8, 0.752], [0.8, 0.768], [0.785, 0.78], [0, 0.78]], 56),
    lathe([[0.34, 0], [0.34, 0.02], [0.09, 0.07], [0.05, 0.14], [0.045, 0.6], [0.16, 0.74]], 28),
  ]);
}

export const plateGeometry = () =>
  lathe([[0, 0.006], [0.085, 0.006], [0.1, 0.014], [0.145, 0.022], [0.147, 0.026], [0.1, 0.019], [0.084, 0.011], [0, 0.011]]);

export const glassGeometry = () =>
  lathe([[0, 0.004], [0.032, 0.004], [0.034, 0.01], [0.006, 0.018], [0.005, 0.09], [0.03, 0.115], [0.041, 0.15], [0.034, 0.2]], 24);

export function cutleryGeometry() {
  const piece = (x: number) => [
    at(new THREE.BoxGeometry(0.009, 0.004, 0.13), x, 0.005, 0.03),
    at(new THREE.CylinderGeometry(0.013, 0.013, 0.004, 14).scale(1, 1, 1.9), x, 0.006, -0.055),
  ];
  return mergeGeometries([...piece(-0.185), ...piece(0.185)]);
}

export const shadeGeometry = () =>
  lathe([[0.03, 0.26], [0.05, 0.25], [0.07, 0.19], [0.16, 0.11], [0.25, 0.02], [0.262, 0], [0.255, 0.004], [0.15, 0.105], [0.06, 0.18]], 48);

export const bowlGeometry = () =>
  lathe([[0, 0], [0.026, 0], [0.041, 0.02], [0.044, 0.036], [0.041, 0.036], [0.037, 0.021], [0, 0.006]], 28);

export const trayGeometry = () =>
  lathe([[0, 0], [0.2, 0], [0.215, 0.02], [0.22, 0.021], [0.217, 0.025], [0.2, 0.006], [0, 0.006]], 56);

/** Shopfront wall with real openings for the door and both windows. */
export function facadeGeometry() {
  const rect = (path: THREE.Path, x0: number, y0: number, x1: number, y1: number) => {
    path.moveTo(x0, y0);
    path.lineTo(x1, y0);
    path.lineTo(x1, y1);
    path.lineTo(x0, y1);
    path.closePath();
    return path;
  };
  const wall = rect(new THREE.Shape(), -16, 0, 16, 9) as THREE.Shape;
  wall.holes.push(
    rect(new THREE.Path(), -1.3, 0.001, 1.3, 3.1),
    rect(new THREE.Path(), 2.1, 0.8, 5.3, 3.1),
    rect(new THREE.Path(), -5.3, 0.8, -2.1, 3.1),
  );
  const geometry = new THREE.ExtrudeGeometry(wall, { depth: 0.3, bevelEnabled: false });
  geometry.translate(0, 0, -0.15);
  return geometry;
}

export function shrubGeometry(rand: () => number) {
  const leaf = () => {
    const a = rand() * Math.PI * 2;
    const b = Math.acos(rand() * 1.7 - 0.85);
    const r = 0.24 + rand() * 0.12;
    return at(
      new THREE.CircleGeometry(0.045 + rand() * 0.03, 5),
      Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r * 1.15, Math.sin(b) * Math.sin(a) * r,
      rand() * 3, rand() * 3, rand() * 3,
    );
  };
  return mergeGeometries(Array.from({ length: 420 }, leaf));
}
