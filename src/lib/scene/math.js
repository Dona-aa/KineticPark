import * as T from 'three';
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  TAU = 2 * Math.PI,
  { sin, cos, abs, max, min, pow, floor } = Math,
  clamp = (v, l = 0, r = 1) => max(l, min(r, v)),
  mod = (v, r = 1) => ((v % r) + r) % r,
  each = (n, f) => Array.from({ length: n }, (_, i) => f(i, (i * TAU) / n));

// Scenery and bursts share a reproducible random sequence per park.
export function createRandom() {
  let seed = 728;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    pick = (a) => a[floor(rand() * a.length)];
  return { rand, pick };
}
