import * as T from 'three';
import { V, abs, max, min, pow, floor } from './math.js';

// Rasterize the same indexed 3D meshes on browsers without GPU support.

export function software(canvas, camera, eye, { scene, land, trackGroup, carousel, wheel, bulbs }) {
  let drawW,
    drawH,
    night = 0;
  const pos = V(),
    light = V(-0.53, 0.79, 0.39).normalize(),
    half = V();
  let context = canvas.getContext('2d'),
    img,
    buf,
    depth,
    saveZ,
    saveC,
    prev = '',
    verts = new Float32Array(0);
  const fixed = [],
    moving = [],
    tmp = new T.Matrix4(),
    proj = new T.Matrix4(),
    w2c = new T.Matrix4();
  function dimensions(w, h) {
    drawW = w;
    drawH = h;
    shade = null;
    canvas.width = drawW;
    canvas.height = drawH;
    img = context.createImageData(drawW, drawH);
    buf = new Uint32Array(img.data.buffer);
    depth = new Float32Array(buf.length);
    saveZ = new Float32Array(buf.length);
    saveC = new Uint32Array(buf.length);
    prev = '';
  }
  scene.traverse((m) => {
    if (!m.isMesh) return;
    let g = m.geometry,
      a = g.attributes,
      p = a.position.array,
      n = a.normal.array,
      i = g.index.array,
      c = a.color.array,
      cols = new Uint8Array(c.length);
    for (let k = 0; k < c.length; k++) cols[k] = 255 * pow(c[k], 1 / 2.2);
    let f = { m, p, n, i, cols, b: g.boundingSphere };
    (m.lit === -1 && [land, trackGroup, carousel, wheel].includes(m.parent) ? fixed : moving).push(
      f
    );
  });
  function mesh({ m, p, n, i, cols, b }) {
    if (!makingShadow) {
      for (let g = m.parent; g; g = g.parent) if (!g.visible) return;
    }
    tmp.multiplyMatrices(proj, m.matrixWorld);
    let o = pos.copy(b.center).applyMatrix4(tmp);
    if (
      o.x < -b.radius * w2c.elements[0] ||
      o.x > drawW + b.radius * w2c.elements[0] ||
      o.y < -b.radius * w2c.elements[0] ||
      o.y > drawH + b.radius * w2c.elements[0]
    )
      return;
    let v = tmp.elements,
      r = m.matrixWorld.elements;
    let ll = light,
      ax = r[0] * ll.x + r[1] * ll.y + r[2] * ll.z,
      ay = r[4] * ll.x + r[5] * ll.y + r[6] * ll.z,
      az = r[8] * ll.x + r[9] * ll.y + r[10] * ll.z;
    let hx = r[0] * half.x + r[1] * half.y + r[2] * half.z,
      hy = r[4] * half.x + r[5] * half.y + r[6] * half.z,
      hz = r[8] * half.x + r[9] * half.y + r[10] * half.z;
    if (verts.length < p.length * 2) verts = new Float32Array(p.length * 2);
    let q = verts,
      em = m.lit >= 0,
      lit = em ? bulbs[m.lit].color.r : 1;
    for (let k = 0, j = 0; k < p.length; k += 3, j += 6) {
      let x = p[k],
        y = p[k + 1],
        z = p[k + 2];
      q[j] = x * v[0] + y * v[4] + z * v[8] + v[12];
      q[j + 1] = x * v[1] + y * v[5] + z * v[9] + v[13];
      q[j + 2] = x * v[2] + y * v[6] + z * v[10] + v[14];
      let a = n[k],
        b = n[k + 1],
        c = n[k + 2];
      let bright = em
        ? lit
        : (0.691 +
            0.155 * b +
            0.402 * max(0, a * ax + b * ay + c * az) -
            0.093 * max(0, -a * ax - b * ay - c * az)) *
          (1 - night * 0.57);
      let spec = em ? 0 : a * hx + b * hy + c * hz;
      spec = spec > 0.82 ? pow(spec, 26) * 38 * (1 - 0.8 * night) : 0;
      q[j + 3] = min(255, cols[k] * bright + spec);
      q[j + 4] = min(255, cols[k + 1] * bright * (0.977 + night * 0.152) + spec);
      q[j + 5] = min(255, cols[k + 2] * bright * (0.935 + night * 0.72) + spec + night * 17);
    }
    for (let k = 0; k < i.length; k += 3) {
      let a = i[k] * 6,
        b = i[k + 1] * 6,
        c = i[k + 2] * 6;
      let x = q[a],
        y = q[a + 1],
        x1 = q[b],
        y1 = q[b + 1],
        x2 = q[c],
        y2 = q[c + 1];
      let l = max(0, Math.ceil(min(x, x1, x2))),
        r = min(drawW - 1, floor(max(x, x1, x2))),
        top = max(0, Math.ceil(min(y, y1, y2))),
        bot = min(drawH - 1, floor(max(y, y1, y2)));
      if (l > r || top > bot) continue;
      let dx = x1 - x,
        dy = y1 - y,
        ex = x2 - x,
        ey = y2 - y,
        det = dx * ey - ex * dy;
      if (abs(det) < 0.005) continue;
      let ia = ey / det,
        ib = -ex / det,
        ic = -dy / det,
        ii = dx / det;
      for (let yy = top; yy <= bot; yy++) {
        let u = (l - x) * ia + (yy - y) * ib,
          vv = (l - x) * ic + (yy - y) * ii,
          ind = yy * drawW + l;
        for (let xx = l; xx <= r; xx++, ind++, u += ia, vv += ic) {
          let w = 1 - u - vv;
          if (u < -0.00002 || vv < -0.00002 || w < -0.00002) continue;
          let z = q[a + 2] * w + q[b + 2] * u + q[c + 2] * vv;
          if (depth[ind] <= z || (!makingShadow && z < camera.near - 75.05)) continue;
          depth[ind] = z;
          let cr = q[a + 3] * w + q[b + 3] * u + q[c + 3] * vv,
            cg = q[a + 4] * w + q[b + 4] * u + q[c + 4] * vv,
            cb = q[a + 5] * w + q[b + 5] * u + q[c + 5] * vv;
          buf[ind] = 0xff000000 | (cb << 16) | (cg << 8) | cr;
        }
      }
    }
  }
  let makingShadow = false,
    shade,
    sm = new T.Matrix4(),
    toLight = new T.Matrix4(),
    inv = new T.Matrix4();
  function shadowPass() {
    let sc = new T.OrthographicCamera(-14, 14, 10, -10, 0.1, 150);
    sc.position.copy(light).multiplyScalar(52);
    sc.lookAt(0, 0, 0);
    sc.updateMatrixWorld();
    makingShadow = true;
    sm.multiplyMatrices(w2c, sc.projectionMatrix).multiply(sc.matrixWorldInverse);
    proj.copy(sm);
    depth.fill(1e6);
    buf.fill(0);
    for (let f of fixed) mesh(f);
    for (let f of moving) if (f.m.lit === -1) mesh(f);
    shade = depth.slice();
    makingShadow = false;
  }
  function shadeFrame() {
    let k = toLight.multiplyMatrices(sm, inv.copy(proj).invert()).elements;
    for (let j = 0, y = 0; y < drawH; y++) {
      let ox = k[4] * y + k[12],
        oy = k[5] * y + k[13],
        oz = k[6] * y + k[14];
      for (let x = 0; x < drawW; x++, j++) {
        let z = depth[j];
        if (z > 100) continue;
        let xx = Math.round(ox + k[0] * x + k[8] * z),
          yy = Math.round(oy + k[1] * x + k[9] * z),
          zz = oz + k[2] * x + k[10] * z;
        if (xx <= 2 || yy <= 2 || xx >= drawW - 3 || yy >= drawH - 3) continue;
        let a = yy * drawW + xx,
          d = zz - 0.084;
        let n =
          (shade[a] < d) +
          (shade[a + 2] < d) +
          (shade[a - 2] < d) +
          (shade[a + drawW * 2] < d) +
          (shade[a - drawW * 2] < d);
        if (n) {
          let c = buf[j],
            f = n * 0.052 * (1 - night * 0.6);
          buf[j] =
            0xff000000 |
            ((((c >>> 16) & 255) * (1 - f * 0.65)) << 16) |
            ((((c >>> 8) & 255) * (1 - f * 0.9)) << 8) |
            ((c & 255) * (1 - f));
        }
      }
    }
  }
  function render(view, dusk) {
    night = dusk;
    let w = drawW / 2,
      h = drawH / 2;
    w2c.set(w, 0, 0, w, 0, -h, 0, h, 0, 0, 75, 0, 0, 0, 0, 1);
    if (!shade || shade.length !== buf.length) shadowPass();
    let near = camera.near;
    camera.near = 0.1;
    camera.updateProjectionMatrix();
    proj.multiplyMatrices(w2c, camera.projectionMatrix).multiply(camera.matrixWorldInverse);
    camera.near = near;
    camera.updateProjectionMatrix();
    w2c.elements[0] = drawH / view[3];
    half.copy(eye).add(light).normalize();
    let key = view.join() + ',' + floor(night * 15);
    if (key !== prev) {
      depth.fill(1e6);
      buf.fill(0);
      for (let f of fixed) mesh(f);
      shadeFrame();
      saveC.set(buf);
      saveZ.set(depth);
      prev = key;
    } else {
      depth.set(saveZ);
      buf.set(saveC);
    }
    for (let f of moving) mesh(f);
    for (let j = drawW * 5; j < buf.length - drawW * 5; j++) {
      let z = depth[j];
      if (z > 100) continue;
      let f = 0;
      for (let d of [-drawW, drawW, -1, 1]) {
        let dz = z - depth[j + d * 4];
        if (dz > 0.14 && dz < 3) f += 0.111;
      }
      if (f > 0) {
        let c = buf[j];
        buf[j] =
          0xff000000 |
          ((((c >>> 16) & 255) * (1 - f)) << 16) |
          ((((c >>> 8) & 255) * (1 - f)) << 8) |
          ((c & 255) * (1 - f));
      }
    }
    context.putImageData(img, 0, 0);
  }
  return { dimensions, render };
}
