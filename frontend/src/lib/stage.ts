/** Where the visitor is in the story. Written by scroll and the floor plan, read by the 3D scene every frame. */
export const stage = { t: 0, table: 4 };

export type Vec3 = [number, number, number];
type Key<T> = [at: number, value: T];

/** Piecewise-linear lookup. Keys must be in ascending order; the ends hold. */
export function track(keys: Key<number>[], t: number): number {
  const next = keys.findIndex(([at]) => at > t);
  if (next === 0) return keys[0][1];
  if (next === -1) return keys[keys.length - 1][1];
  const [a, from] = keys[next - 1];
  const [b, to] = keys[next];
  return from + ((to - from) * (t - a)) / (b - a);
}

export function trackVec(keys: Key<Vec3>[], t: number): Vec3 {
  return [0, 1, 2].map((axis) => track(keys.map(([at, v]) => [at, v[axis]]), t)) as Vec3;
}

/** Section order on the page. The whole number of `t` is the section, the fraction is progress through it. */
export const SCENES = [
  "entrance", "problem", "transformation", "demo", "intelligence", "journey", "identity", "pricing", "final", "book",
] as const;
export type Scene = (typeof SCENES)[number];

/** Dining tables as [x, z], numbered 1 to 8 from the door. */
export const TABLES: [number, number][] = [
  [-3.1, -3.6], [3.1, -3.6], [-3.1, -7.2], [3.1, -7.2], [-3.1, -10.8], [3.1, -10.8], [-3.1, -14.4], [3.1, -14.4],
];

/** Lamps welcome you in, go dark for the problem, then come back one table at a time. */
export function lampPower(index: number, t: number): number {
  return track([[0.75, 1], [1.15, 0.05], [2.15 + index * 0.07, 0.05], [2.25 + index * 0.07, 1]], t);
}
