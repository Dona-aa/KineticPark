import * as T from 'three';
import { TAU, sin, abs, clamp } from '../scene/math.js';

import { progress } from './timelines.js';
// Apply sampled WAAPI progress to the corresponding 3D objects.
export function createPose(
  { gates, hub, cabins, cars, trackSample, L, deck, horses, bulbs },
  clock,
  horseMotions,
  lightMotions
) {
  const matrix = new T.Matrix4();
  const lightKeys = bulbs.map((m, i) => clock(1900, 1, 'ease-in-out'));
  let showOpen = clock(3200, 1, 'ease-in-out');

  return function applyPose({
    show,
    t,
    night,
    wheelPhase,
    coast,
    sway,
    travel,
    orbit,
    bounceClock,
    drag,
    heights
  }) {
    showOpen.currentTime = show ? clamp(t - 6350, 0, 3200) : 0;
    gates.forEach((g, i) => (g.rotation.y = (i ? -1 : 1) * 1.62 * progress(showOpen)));
    let theta = wheelPhase * TAU;
    hub.rotation.z = -theta;
    cabins.forEach((g, i) => {
      let k = coast ? progress(coast) : 1;
      g.rotation.z = theta + (coast ? sin(k * TAU * 1.8 - i * 0.04) * sway * (1 - k) : 0);
    });
    cars.forEach((g, i) => {
      let { p, d, u, side } = trackSample(travel - (i * 1.03) / L);
      g.position.copy(p).addScaledVector(u, 0.051);
      g.quaternion.setFromRotationMatrix(matrix.makeBasis(d, u, side));
    });
    deck.rotation.y = TAU * orbit;
    horseMotions.forEach((a, i) => {
      a.currentTime = bounceClock;
      lightMotions[i].currentTime = bounceClock;
    });
    horses.forEach((g, i) => {
      let a = horseMotions[i];
      let q = progress(a),
        h = +getComputedStyle(a.effect.target).opacity;
      g.position.y = 1.15 + (drag?.horse === i ? heights[i] : h);
      g.rotation.z = sin(q * TAU) * 0.075;
    });
    bulbs.forEach((m, i) => {
      lightKeys[i].currentTime = show ? clamp(t - 1520 - i * 467, 0, 1900) : 1900;
      let power = progress(lightKeys[i]),
        beat = i < 2 ? 1 : 0.53 + 0.53 * (1 - abs(progress(lightMotions[i - 2]) * 2 - 1));
      m.color.setScalar(0.27 + power * beat * (1 + night * 0.76));
    });
  };
}
