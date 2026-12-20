import * as T from 'three';
import { V, cos, each } from './math.js';
import { red, scarlet, gold, cream, sea, ink, wood, oak, yellow, lamps } from '../data/scene.js';

export function buildGround(
  scene,
  { group, land, pebble, part, box, rounded, ball, dot, cyl, star },
  { rand, pick }
) {
  function slab(c, y, w, d, r, h) {
    let s = new T.Shape(),
      x = -w / 2,
      z = -d / 2;
    s.moveTo(x + r, z);
    s.lineTo(-x - r, z);
    s.quadraticCurveTo(-x, z, -x, z + r);
    s.lineTo(-x, -z - r);
    s.quadraticCurveTo(-x, -z, -x - r, -z);
    s.lineTo(x + r, -z);
    s.quadraticCurveTo(x, -z, x, -z - r);
    s.lineTo(x, z + r);
    s.quadraticCurveTo(x, z, x + r, z);
    part(
      land,
      new T.ExtrudeGeometry(s, {
        depth: h,
        bevelSize: 0.06,
        bevelThickness: 0.06,
        bevelSegments: 2
      }),
      c,
      0,
      y,
      0,
      1,
      1,
      1,
      [-Math.PI / 2, 0, 0]
    );
  }
  slab(0x482a1e, -1.04, 22.4, 15.4, 2.35, 0.25);
  slab(0xa4562c, -0.76, 22.5, 15.5, 2.35, 0.46);
  slab(gold, -0.3, 22.5, 15.5, 2.35, 0.049);
  slab(0x355a34, -0.2, 22.35, 15.35, 2.3, 0.14);
  let lawn = 0x7b9a4b;
  slab(lawn, -0.095, 22.2, 15.2, 2.25, 0.04);
  const sand = 0xe9bf86;
  function path(pts, w) {
    let curve = new T.CatmullRomCurve3(pts.map((p) => V(p[0], 0.023, p[1])));
    let ps = curve.getPoints(38);
    for (let i = 1; i < ps.length; i++) {
      let v = ps[i].clone().sub(ps[i - 1]),
        p = ps[i].clone().lerp(ps[i - 1], 0.5);
      box(land, sand, p.x, 0.017, p.z, w, 0.02, v.length() + 0.21, [0, Math.atan2(v.x, v.z), 0]);
    }
  }
  path(
    [
      [0, 7.5],
      [0, 5],
      [-0.9, 2],
      [-2, -2],
      [0.8, -4.6]
    ],
    1.62
  );
  path(
    [
      [-0.3, 4.1],
      [-2.6, 3.5],
      [-5.35, 3.4],
      [-8, 2.5],
      [-9, -2],
      [-6, -5.4],
      [-2, -4.8]
    ],
    1.27
  );
  path(
    [
      [-0.4, 3.3],
      [2, 4.9],
      [5, 5.4],
      [8.6, 3.3],
      [9.7, 0.8]
    ],
    1.16
  );
  cyl(land, sand, -5.6, 0.03, 0.45, 3.49, 0.07, 3.49, 66);
  cyl(land, sand, 4.65, 0.03, 2.13, 3.25, 0.07, 3.25, 66);
  function pine(x, z, h) {
    let green = pick([0x185443, 0x17634f, 0x507e38, 0x285a39, 0x376b3d]);
    cyl(land, wood, x, h * 0.18, z, 0.095, h * 0.36, 0.08, 6);
    each(4, (i) => {
      let r = h * (0.227 - i * 0.033);
      cyl(land, green, x, h * (0.31 + i * 0.17), z, r, h * 0.412, 0.013, 9, [0, i * 0.54, 0]);
    });
  }
  function bush(x, z, r) {
    part(
      land,
      pebble,
      pick([0x51813c, 0x507735, 0x5f9139, 0x2d6b46, 0x759b44]),
      x,
      r * 0.38,
      z,
      r,
      r * 0.89,
      r,
      [0, rand() * 3, 0.23]
    );
  }
  each(37, (i) => pine(-9.9 + i * 0.55, -6.82 + rand() * 0.55, 1.45 + rand() * 2.43));
  each(23, (i) => pine(-10 + rand() * 0.98, -5.8 + i * 0.51, 1.2 + rand() * 2.32));
  each(11, (i) => pine(10 + rand() * 0.57, -5.7 + i * 0.53, 1.35 + rand() * 1.6));
  for (let s of [-1, 1])
    each(12, (i) => {
      let x = s * (7.68 + rand() * 2.8),
        z = 3.5 + rand() * 2.65;
      if (s < 0 || z > 4.18) pine(x, z, 0.95 + rand() * 1.6);
    });
  each(180, (i) => {
    let s = i % 2 ? 1 : -1,
      x = (1.6 + rand() * 8.3) * s,
      z = i < 100 ? 6 + rand() : -6 + rand();
    bush(x, z, 0.2 + 0.29 * rand());
    if (i % 3)
      each(3, () =>
        part(
          land,
          pebble,
          pick([0xff6b31, cream, yellow]),
          x + rand() * 0.49,
          0.53,
          z + rand() * 0.38,
          0.105,
          0.108,
          0.1
        )
      );
  });
  for (let [x, z] of lamps) {
    cyl(land, ink, x, 0.82, z, 0.068, 1.58, 0.04, 9);
    cyl(land, ink, x, 0.19, z, 0.138, 0.38, 0.095, 9);
    cyl(land, gold, x, 1.45, z, 0.092, 0.09);
    dot(land, x, 1.665, z, 0.23, 1);
    cyl(land, ink, x, 1.9, z, 0.244, 0.19, 0.035, 8);
  }
  function booth(x, z) {
    rounded(land, red, x, 0.85, z, 1.9, 1.67, 1.33);
    box(land, ink, x, 1.07, z + 0.67, 1.51, 0.71, 0.05);
    for (let s of [-1, 1]) box(land, cream, x + s * 0.85, 0.83, z + 0.688, 0.094, 1.64, 0.086);
    box(land, gold, x, 0.68, z + 0.77, 1.8, 0.1, 0.32);
    each(9, (i) => {
      box(
        land,
        i % 2 ? cream : scarlet,
        x + (i - 4) * 0.24,
        1.82,
        z,
        0.245,
        0.21,
        1.84,
        [0.18, 0, 0]
      );
      ball(land, i % 2 ? cream : scarlet, x + (i - 4) * 0.24, 1.55, z + 0.88, 0.12, 0.13, 0.074);
    });
    box(land, red, x, 2.13, z, 1.66, 0.54, 0.19);
    star(land, cream, x, 2.14, z + 0.124, 0.22);
    for (let s of [-1, 1])
      each(3, (i) => dot(land, x + s * (0.38 + i * 0.16), 2.14, z + 0.112, 0.052, 1));
  }
  booth(-5.3, 5.13);
  const gates = [];
  for (let s of [-1, 1]) {
    let x = s * 1.57;
    box(land, cream, x, 1.26, 6.83, 0.38, 2.47, 0.44);
    for (let y of [0.27, 2.32, 2.68]) box(land, red, x, y, 6.83, 0.52, 0.19, 0.53);
    ball(land, gold, x, 2.89, 6.83, 0.2);
    let d = group(scene, x, 0, 6.84);
    gates.push(d);
    each(8, (i) => {
      let xx = -s * (0.24 + i * 0.184),
        h = 1.14 + cos(i * 0.39) * 0.22;
      box(d, ink, xx, h / 2 + 0.05, 0, 0.054, h, 0.082);
      ball(d, gold, xx, h + 0.076, 0, 0.053);
    });
    for (let y of [0.22, 1]) box(d, ink, -s * 0.85, y, 0, 1.36, 0.069, 0.091);
  }
  rounded(land, sea, 0, 2.38, 6.83, 3.2, 0.63, 0.26, 0.1);
  for (let y of [2.11, 2.64]) box(land, gold, 0, y, 6.99, 3.14, 0.045, 0.06);
  each(5, (i) => star(land, gold, (i - 2) * 0.54, 2.39, 7, 0.18));
  function bench(x, z, rot) {
    let b = group(scene, x, 0.08, z);
    b.rotation.y = rot;
    for (let side of [-0.56, 0.56]) {
      box(b, ink, side, 0.175, 0, 0.08, 0.37, 0.4);
      box(b, ink, side, 0.53, -0.19, 0.072, 0.5, 0.072);
    }
    each(3, (i) => box(b, oak, 0, 0.39, -0.17 + i * 0.16, 1.48, 0.07, 0.14));
    each(2, (i) => box(b, oak, 0, 0.59 + i * 0.17, -0.19, 1.48, 0.13, 0.08));
  }
  bench(3.4, 5.97, 3.32);
  bench(-2.65, 2.32, -0.35);
  bench(-7.5, 3.76, 2.4);
  bench(7.85, 4.96, 2.48);

  return { gates };
}
