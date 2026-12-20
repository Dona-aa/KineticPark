import { abs, min, floor, clamp, mod } from '../scene/math.js';

import { zoneWidth as width } from '../data/rides.js';
// Distance samples become WAAPI offsets. Rebuild the table when a speed zone changes.
export function buildProfile(paths, curve, zone, zoneKind) {
  const rideSpeed = (p) =>
    zone == null ? 1 : 1 + (zoneKind === 'slow' ? 3.7 : -0.74) * (1 - cueDistance(p));
  function cueDistance(p) {
    let v = clamp((abs(mod(p - zone + 0.5) - 0.5) - width * 0.71) / (width * 0.29));
    return v * v * (3 - 2 * v);
  }

  let profile = [0];
  for (let j = 1; j < paths.length; j++)
    profile.push(
      profile[j - 1] +
        rideSpeed(j / 360) * (curve === 'gravity' ? 1 / Math.sqrt(6.04 - paths[j].p.y) : 1)
    );
  let end = profile.at(-1);
  profile = profile.map((v) => {
    let t = v / end;
    return curve === 'ease' ? Math.acos(clamp(1 - 2 * t, -1, 1)) / Math.PI : t;
  });

  return profile;
}
export function timeAt(profile, p) {
  let k = clamp(p) * 360,
    j = min(359, floor(k));
  return profile[j] + (profile[j + 1] - profile[j]) * (k - j);
}
