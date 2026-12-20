import * as T from 'three';
import { V, TAU, sin, cos, each } from './math.js';
import { red, scarlet, gold, cream, ivory, teal, ink, wood, oak, brass } from '../data/scene.js';

export function buildCarousel(scene, { group, part, ball, dot, cyl, rod, ring }) {
  // Striped carousel with carved ponies
  let carousel = group(scene, 4.7, 0, 2.28),
    deck = group(carousel),
    horses = [];
  cyl(carousel, red, 0, 0.26, 0, 2.77, 0.42, 2.77, 64);
  for (let y of [0.115, 0.434]) ring(carousel, gold, 0, y, 0, 2.754, 0.069, true);
  cyl(deck, oak, 0, 0.49, 0, 2.68, 0.12, 2.68, 64);
  cyl(deck, teal, 0, 1.94, 0, 0.8, 2.8, 0.8, 12);
  each(12, (i, a) => {
    cyl(deck, gold, 0.8 * sin(a), 1.95, 0.8 * cos(a), 0.057, 2.9, 0.057, 8);
  });
  for (let y of [0.69, 3.1]) cyl(deck, red, 0, y, 0, 1, 0.24, 1, 24);
  cyl(deck, cream, 0, 3.33, 0, 2.94, 0.28, 2.94, 64);
  cyl(deck, red, 0, 3.55, 0, 3, 0.32, 3, 64);
  for (let y of [3.2, 3.41, 3.74]) ring(deck, gold, 0, y, 0, 3, 0.054, true);
  each(24, (i, a) => {
    let c = i % 2 ? ivory : red;
    for (let [h, y, r, t] of [
      [0.52, 4, 3, 1.41],
      [0.7, 4.61, 1.41, 0.24]
    ]) {
      part(deck, new T.CylinderGeometry(t, r, h, 4, 1, true, a, TAU / 24), c, 0, y, 0);
    }
    ball(deck, gold, 3 * sin(a), 3.568, 3 * cos(a), 0.1, 0.1, 0.1);
  });
  cyl(carousel, gold, 0, 5.28, 0, 0.048, 0.89);
  ball(carousel, gold, 0, 4.96, 0, 0.21);
  ball(carousel, gold, 0, 5.78, 0, 0.102);
  let flag = new T.Shape();
  flag.moveTo(0, 0);
  flag.lineTo(0.91, -0.19);
  flag.lineTo(0, -0.39);
  part(
    carousel,
    new T.ExtrudeGeometry(flag, { depth: 0.024, bevelEnabled: false }),
    scarlet,
    0,
    5.7,
    0
  );
  each(64, (i, a) => {
    dot(deck, 3 * sin(a), 3.27, 3 * cos(a), 0.064, 2 + (i % 8));
    dot(deck, 2.77 * sin(a), 0.26, 2.77 * cos(a), 0.049, 2 + (i % 8));
  });
  each(8, (i, a) => {
    let x = 2.086 * sin(a),
      z = 2.086 * cos(a),
      g = group(deck, x, 1.5, z);
    g.rotation.y = a;
    horses.push(g);
    cyl(deck, gold, x, 1.88, z, 0.046, 2.68, 0.046, 10);
    for (let y of [0.63, 3.12]) cyl(deck, brass, x, y, z, 0.12, 0.2, 0.11, 9);
    let c = i % 3 ? ivory : 0xedb679,
      mane = i % 3 ? 0xb86026 : 0x63311f;
    ball(g, c, 0, 0, 0, 0.48, 0.225, 0.193);
    ball(g, c, 0.316, 0.202, 0, 0.166, 0.36, 0.139, [0, 0, -0.43]);
    ball(g, c, 0.505, 0.426, 0, 0.226, 0.15, 0.13, [0, 0, -0.44]);
    ball(g, c, 0.659, 0.338, 0, 0.111, 0.104, 0.113);
    for (let s of [-1, 1]) {
      ball(g, c, 0.425, 0.584, s * 0.07, 0.047, 0.11, 0.05, [0, 0, 0.23]);
      ball(g, ink, 0.527, 0.476, s * 0.115, 0.027);
      let knee = V(0.54, 0.026 + s * 0.12, s * 0.108),
        foot = V(0.608, -0.228 + s * 0.128, s * 0.108);
      rod(g, c, V(0.258, 0, s * 0.102), knee, 0.062);
      rod(g, c, knee, foot, 0.049);
      ball(g, wood, ...foot.toArray(), 0.067, 0.059, 0.059);
      let hock = V(-0.421, -0.139, s * 0.123),
        back = V(-0.61 + s * 0.124, -0.32 + s * 0.078, s * 0.112);
      rod(g, c, V(-0.251, 0, s * 0.104), hock, 0.083);
      rod(g, c, hock, back, 0.057);
      ball(g, wood, ...back.toArray(), 0.074, 0.058, 0.061);
    }
    each(5, (j) => ball(g, mane, 0.157 + 0.052 * j, 0.196 + j * 0.082, 0, 0.093, 0.092, 0.141));
    ball(g, mane, -0.52, 0.001, 0, 0.227, 0.111, 0.095, [0, 0, 0.59]);
    ball(g, mane, -0.71, -0.085, 0, 0.16, 0.066, 0.076);
    ball(g, i % 2 ? red : teal, -0.075, 0.126, 0, 0.212, 0.131, 0.215);
    ball(g, gold, -0.069, 0.22, 0, 0.19, 0.051, 0.175);
  });

  return { carousel, deck, horses };
}
