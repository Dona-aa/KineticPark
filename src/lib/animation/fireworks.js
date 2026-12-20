import { sin, cos, abs, max, min, floor, clamp, each } from '../scene/math.js';

import { palette } from '../data/rides.js';
import { progress } from './timelines.js';
export function createFireworks(clock, rand) {
  const bursts = [];
  function makeBurst(x, y, at, r, count, index) {
    const sparks = each(count, (i, a) => {
      let rad = r * (i % 3 === 0 ? 0.56 : 0.92) * (0.73 + rand() * 0.47),
        angle = a + rand() * 0.043;
      return {
        dx: cos(angle) * rad,
        dy: sin(angle) * rad,
        v: 0.83 + rand() * 0.21,
        c: i % 3 === 0 ? palette[(index + 3) % 6] : palette[index % 6],
        s: 0.6 + rand() * 1.2
      };
    });
    let life = clock(1780 + rand() * 540, 1);
    life.pause();
    return { x, y, at, sparks, life };
  }
  for (let i = 0; i < 11; i++)
    bursts.push(
      makeBurst(
        [0.4, 0.84, 0.65, 0.78, 0.52, 0.33, 0.9, 0.47, 0.67, 0.81, 0.39][i],
        0.115 + rand() * 0.185,
        7540 + i * 576,
        0.102 + rand() * 0.055,
        48,
        i
      )
    );
  for (let i = 0; i < 18; i++)
    bursts.push(
      makeBurst(
        0.345 + ((i * 7) % 18) * 0.033,
        0.11 + rand() * 0.225,
        13700 + i * 147,
        0.075 + rand() * 0.087,
        54,
        i + 2
      )
    );
  for (let i = 0; i < 5; i++)
    bursts.push(
      makeBurst(0.39 + 0.123 * i, 0.18 + abs(i - 2) * 0.038, 16380 + i * 61, 0.143, 65, i)
    );
  const nativeCount = bursts.length;

  function add(x, y, at) {
    if (bursts.length >= nativeCount + 18) bursts.splice(nativeCount, 1)[0].life.cancel();
    bursts.push(makeBurst(x, clamp(y, 0.085, 0.46), at, 0.147, 73, floor(rand() * 6)));
  }
  function draw(gl, fuzzy, W, H, t) {
    const size = min(W, H);
    gl.save();
    gl.lineCap = 'round';
    gl.globalCompositeOperation = 'lighter';
    for (let b of bursts) {
      let dt = t - b.at;
      if (dt < -520 || dt > 2350) continue;
      let x = W * b.x,
        y = H * b.y;
      if (dt < 0) {
        let u = dt / -520,
          h = H * 0.38;
        gl.strokeStyle = '#ffd48b';
        gl.lineWidth = 2.3;
        gl.globalAlpha = 0.9;
        gl.beginPath();
        gl.moveTo(x, y + u * u * h);
        gl.lineTo(x, y + (u + 0.075) ** 2 * h + 4);
        gl.stroke();
        gl.globalAlpha = 0.6;
        gl.drawImage(fuzzy, x - 12, y + u * u * h - 12, 24, 24);
        continue;
      }
      b.life.currentTime = dt;
      let a = progress(b.life);
      if (a > 0.999) continue;
      if (a < 0.19) {
        gl.globalAlpha = (1 - a / 0.19) * 0.94;
        gl.drawImage(fuzzy, x - 45, y - 45, 90, 90);
      }
      for (let s of b.sparks) {
        let k = clamp(a / s.v),
          p = 1 - (1 - k) ** 3,
          q = 1 - (1 - max(0, k - 0.053)) ** 3;
        let xx = x + s.dx * size * p,
          yy = y + (s.dy * p + k * k * 0.093) * size;
        gl.globalAlpha = clamp((1 - k) * 1.65) * (0.84 + 0.15 * sin(58 * k + s.dx * 72));
        gl.strokeStyle = s.c;
        gl.lineWidth = s.s * (2 - k);
        gl.beginPath();
        gl.moveTo(x + s.dx * size * q, y + (s.dy * q + max(0, k - 0.044) ** 2 * 0.093) * size);
        gl.lineTo(xx, yy);
        gl.stroke();
        if (k < 0.72) {
          gl.globalAlpha *= 0.47;
          gl.drawImage(fuzzy, xx - 8, yy - 8, 16, 16);
        }
      }
    }
    gl.restore();
  }

  function reset() {
    for (const b of bursts.splice(nativeCount)) b.life.cancel();
  }
  return {
    add,
    draw,
    reset,
    get count() {
      return bursts.length;
    }
  };
}
