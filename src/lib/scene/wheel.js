import { V, sin, cos, each } from './math.js';
import { red, scarlet, gold, cream, teal, sea, ink, yellow, brass } from '../data/scene.js';

export function buildWheel(scene, { group, rounded, ball, dot, cyl, rod, ring, star }) {
  // Wheel with suspended enamel cabins
  const wheel = group(scene, -5.63, 0, 0.32);
  wheel.rotation.y = 0.37;
  const hub = group(wheel, 0, 4.72, 0),
    cabins = [];
  rounded(wheel, sea, 0, 0.28, 0, 4.6, 0.42, 2.33, 0.15);
  rounded(wheel, brass, 0, 0.53, 0, 4.65, 0.083, 2.4, 0.04);
  for (let s of [-1, 1]) {
    for (let j of [-1, 1]) {
      rod(wheel, red, V(j * 1.8, 0.52, s * 0.94), V(0, 4.76, s * 0.63), 0.157, true);
      rod(wheel, gold, V(j * 1.8, 0.53, s * 1.1), V(0, 4.76, s * 0.78), 0.035);
    }
    ring(hub, red, 0, 0, s * 0.49, 3.18, 0.102);
    ring(hub, gold, 0, 0, s * 0.49, 2.89, 0.047);
    each(12, (i, a) => {
      let anchor = (k) => V(3.16 * sin(a + k), 3.16 * cos(a + k), s * 0.49);
      rod(hub, cream, V(0, 0, s * 0.49), anchor(0), 0.052);
      rod(hub, gold, V(0, 0, s * 0.49), anchor(0.26), 0.025);
      rod(hub, scarlet, anchor(0), V(3.16 * sin(a), 3.16 * cos(a), -s * 0.49), 0.056);
    });
  }
  each(84, (i, a) => dot(hub, 3.19 * sin(a), 3.19 * cos(a), 0.57, 0.074, i % 4));
  each(12, (i, a) => {
    let g = group(hub, 3.16 * sin(a), 3.16 * cos(a), 0);
    cabins.push(g);
    let c = [scarlet, teal, yellow, red][i % 4];
    cyl(g, ink, 0, -0.1, 0, 0.048, 0.22);
    cyl(g, c, 0, -0.26, 0, 0.606, 0.23, 0.16, 12);
    cyl(g, cream, 0, -0.39, 0, 0.595, 0.069, 0.61, 12);
    cyl(g, c, 0, -0.98, 0, 0.414, 0.36, 0.541, 12);
    cyl(g, gold, 0, -0.79, 0, 0.546, 0.07, 0.545, 12);
    cyl(g, ink, 0, -1.169, 0, 0.393, 0.052, 0.41, 12);
    each(6, (_, a) =>
      rod(
        g,
        cream,
        V(0.47 * sin(a), -0.8, 0.47 * cos(a)),
        V(0.51 * sin(a), -0.36, 0.51 * cos(a)),
        0.033
      )
    );
    cyl(g, sea, 0, -0.75, 0, 0.37, 0.155, 0.369, 12);
    ball(g, gold, 0, -0.119, 0, 0.093);
  });
  cyl(wheel, sea, 0, 4.72, 0, 0.526, 1.94, 0.526, 32, [Math.PI / 2, 0, 0]);
  for (let s of [-1, 1]) {
    cyl(wheel, gold, 0, 4.72, s * 0.96, 0.647, 0.15, 0.647, 36, [Math.PI / 2, 0, 0]);
    cyl(wheel, red, 0, 4.72, s * 1.058, 0.528, 0.08, 0.528, 36, [Math.PI / 2, 0, 0]);
  }
  star(hub, cream, 0, 0, 1.12, 0.439);

  return { wheel, hub, cabins };
}
