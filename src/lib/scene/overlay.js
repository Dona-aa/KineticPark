import { V, sin, cos, clamp, mod, each } from './math.js';
import { lamps } from '../data/scene.js';

import { zoneWidth as width } from '../data/rides.js';
export function createOverlay(canvas, viewport, { route, hub, deck, bulbs }, paths, fireworks) {
  const gl = canvas.getContext('2d');
  const fuzzy = document.createElement('canvas');
  fuzzy.width = fuzzy.height = 96;
  const ctx = fuzzy.getContext('2d'),
    grad = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  grad.addColorStop(0, 'rgba(255,228,130,1)');
  grad.addColorStop(0.14, 'rgba(255,177,51,.61)');
  grad.addColorStop(0.42, 'rgba(249,133,29,.23)');
  grad.addColorStop(1, 'rgba(242,96,4,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 96, 96);

  return function glow(mode, zone, zoneKind, night, time) {
    const { W, H, project, view } = viewport;
    gl.globalAlpha = 1;
    gl.clearRect(0, 0, W, H);
    if (mode === 2 && zone != null) {
      gl.lineCap = 'round';
      gl.strokeStyle = zoneKind === 'slow' ? '#51ebff' : '#ffc23d';
      gl.shadowColor = gl.strokeStyle;
      gl.shadowBlur = 11;
      gl.lineWidth = 6;
      gl.beginPath();
      for (let i = -25; i <= 25; i++) {
        let v = project(route.getPointAt(mod(zone + (i * width) / 25)));
        if (i === -25) gl.moveTo(v.x, v.y);
        else gl.lineTo(v.x, v.y);
      }
      gl.stroke();
      gl.lineWidth = 1.4;
      gl.strokeStyle = '#ffffff';
      gl.stroke();
      gl.shadowBlur = 0;
    }
    if (mode === 4) fireworks.draw(gl, fuzzy, W, H, time);
    if (!night) return;
    let scale = H / view[3];
    function halo(v, r, p) {
      let { x, y } = project(v);
      let h = r * scale;
      gl.globalAlpha = clamp(p * night);
      gl.drawImage(fuzzy, x - h, y - h, h * 2, h * 2);
    }
    for (let [x, z] of lamps) {
      halo(V(x, 1.665, z), 1.26, 1);
      halo(V(x, 0.09, z), 1.45, 0.34);
    }
    each(84, (i, a) =>
      halo(V(3.19 * sin(a), 3.19 * cos(a), 0.57).applyMatrix4(hub.matrixWorld), 0.43, 0.7)
    );
    each(64, (i, a) => {
      if (cos(a + deck.rotation.y - view[4]) > 0) {
        halo(
          V(3 * sin(a), 3.27, 3 * cos(a)).applyMatrix4(deck.matrixWorld),
          0.58,
          0.4 * bulbs[2 + (i % 8)].color.r
        );
        halo(V(2.77 * sin(a), 0.26, 2.77 * cos(a)).applyMatrix4(deck.matrixWorld), 0.32, 0.7);
      }
    });
    each(40, (i) => {
      let p = paths[i * 9].p;
      if (p.y > 1.1) halo(p, 0.488, 0.55);
    });
  };
}
