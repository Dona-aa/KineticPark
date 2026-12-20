import * as T from 'three';
import { V, mod, each } from './math.js';
import {
  red,
  scarlet,
  gold,
  cream,
  sea,
  ink,
  wood,
  oak,
  yellow,
  controlPoints
} from '../data/scene.js';

export function buildCoaster(scene, { group, up, part, box, rounded, dot, cyl, rod }) {
  // Coaster track, elevated wooden supports, articulated cars
  let route = new T.CatmullRomCurve3(
    controlPoints.map((p) => V(...p)),
    true,
    'catmullrom',
    0.51
  );
  route.arcLengthDivisions = 760;
  route.updateArcLengths();
  const L = route.getLength(),
    cars = [],
    trackGroup = group();
  function trackSample(t) {
    let p = route.getPointAt(mod(t)),
      d = route.getTangentAt(mod(t)),
      side = V().crossVectors(d, up).normalize(),
      u = V().crossVectors(side, d).normalize();
    return { p, d, side, u };
  }
  for (let s of [-1, 1]) {
    let line = each(160, (i) => {
      let { p, side } = trackSample(i / 160);
      return p.addScaledVector(side, 0.347 * s);
    });
    part(
      trackGroup,
      new T.TubeGeometry(new T.CatmullRomCurve3(line, true), 256, 0.086, 8, true),
      scarlet,
      0,
      0,
      0
    );
    let bases = each(35, (i) => {
      let { p, side, u } = trackSample(i / 35);
      let q = p
          .clone()
          .addScaledVector(side, 0.342 * s)
          .addScaledVector(u, -0.15),
        base = V(q.x, 0.06, q.z);
      rod(trackGroup, oak, base, q, 0.064, true);
      box(trackGroup, 0xb6a587, q.x, 0.15, q.z, 0.23, 0.3, 0.24);
      return [base, q];
    });
    bases.forEach(([b, q], i) => {
      let [c, r] = bases[(i + 1) % bases.length];
      rod(trackGroup, wood, b, r, 0.043, true);
      rod(trackGroup, wood, c, q, 0.043, true);
      rod(trackGroup, red, q, r, 0.073, true);
      if (q.y > 2.8 && r.y > 2.8)
        rod(trackGroup, oak, b.clone().lerp(q, 0.53), c.clone().lerp(r, 0.53), 0.052, true);
    });
  }
  each(116, (i) => {
    let { p, side, u } = trackSample(i / 116);
    p.addScaledVector(u, -0.065);
    rod(
      trackGroup,
      red,
      p.clone().addScaledVector(side, -0.453),
      p.clone().addScaledVector(side, 0.453),
      0.059,
      true
    );
    if (i % 2 === 0) {
      let l = p.clone().addScaledVector(side, -0.463);
      dot(trackGroup, l.x, l.y, l.z, 0.069, i % 3);
    }
  });
  each(4, (i) => {
    let car = group();
    cars.push(car);
    rounded(car, i === 0 ? yellow : scarlet, 0, 0.36, 0, 0.93, 0.45, 0.925, 0.122);
    box(car, cream, 0, 0.36, 0, 0.924, 0.073, 0.941);
    rounded(car, sea, -0.29, 0.675, 0, 0.18, 0.44, 0.805, 0.082);
    rounded(car, ink, -0.055, 0.595, 0, 0.549, 0.1, 0.735, 0.048);
    for (let s of [-1, 1]) {
      rod(car, gold, V(0.23, 0.52, 0.353 * s), V(0.26, 0.8, 0.353 * s), 0.026);
      for (let x of [-0.28, 0.28])
        cyl(car, ink, x, 0.121, s * 0.34, 0.115, 0.15, 0.115, 11, [Math.PI / 2, 0, 0]);
    }
    rod(car, ink, V(0.26, 0.8, 0.353), V(0.26, 0.8, -0.353), 0.04);
    if (i === 0) for (let s of [-1, 1]) dot(car, 0.457, 0.431, 0.243 * s, 0.089, 1);
  });

  return { route, L, cars, trackGroup, trackSample };
}
