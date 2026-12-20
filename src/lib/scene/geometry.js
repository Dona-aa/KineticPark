import * as T from 'three';
import { V, sin, cos, each } from './math.js';

import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Batch all parts of the same moving object by material and light channel.
export function createGeometry(scene) {
  const groups = [],
    regular = new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.56,
      metalness: 0.12,
      side: T.DoubleSide
    }),
    bulbs = each(10, () => new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  function group(parent = scene, x = 0, y = 0, z = 0) {
    let g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    g.parts = new Map();
    groups.push(g);
    return g;
  }
  const land = group(),
    up = V(0, 1, 0),
    helper = new T.Object3D(),
    matrix = new T.Matrix4(),
    pos = V(),
    nm = new T.Matrix3(),
    normal = V();
  const cube = new T.BoxGeometry(),
    sphere = new T.SphereGeometry(1, 9, 7),
    pebble = new T.IcosahedronGeometry(1, 0),
    cache = {},
    colors = new Map();
  function part(g, geometry, c, x, y, z, sx = 1, sy = 1, sz = 1, rot, lit = -1) {
    let a = g.parts.get(lit);
    if (!a) {
      a = { p: [], n: [], c: [], i: [] };
      g.parts.set(lit, a);
    }
    helper.position.set(x, y, z);
    helper.scale.set(sx, sy, sz);
    helper.rotation.set(0, 0, 0);
    if (rot?.isQuaternion) helper.quaternion.copy(rot);
    else if (rot) helper.rotation.set(...rot);
    helper.updateMatrix();
    matrix.copy(helper.matrix);
    nm.getNormalMatrix(matrix);
    const p = geometry.attributes.position,
      n = geometry.attributes.normal,
      o = a.p.length / 3;
    if (!colors.has(c)) colors.set(c, new T.Color(c));
    let color = colors.get(c);
    for (let j = 0; j < p.count; j++) {
      pos.fromBufferAttribute(p, j).applyMatrix4(matrix);
      normal.fromBufferAttribute(n, j).applyNormalMatrix(nm);
      a.p.push(pos.x, pos.y, pos.z);
      a.n.push(normal.x, normal.y, normal.z);
      a.c.push(color.r, color.g, color.b);
    }
    let idx = geometry.index?.array;
    for (let j = 0; j < (idx?.length ?? p.count); j++) a.i.push(o + (idx ? idx[j] : j));
  }
  function bake() {
    for (let g of groups) {
      for (let [lit, a] of g.parts) {
        let geo = new T.BufferGeometry();
        for (let [k, s] of [
          ['position', 'p'],
          ['normal', 'n'],
          ['color', 'c']
        ])
          geo.setAttribute(k, new T.Float32BufferAttribute(a[s], 3));
        geo.setIndex(a.i);
        geo.computeBoundingSphere();
        let m = new T.Mesh(geo, lit < 0 ? regular : bulbs[lit]);
        m.castShadow = m.receiveShadow = lit < 0;
        m.lit = lit;
        g.add(m);
      }
      g.parts = null;
    }
  }
  function box(g, c, x, y, z, w, h, d, r) {
    part(g, cube, c, x, y, z, w, h, d, r);
  }
  function rounded(g, c, x, y, z, w, h, d, b = 0.055, r) {
    let k = [w, h, d, b].join(':');
    part(g, (cache[k] ??= new RoundedBoxGeometry(w, h, d, 1, b)), c, x, y, z, 1, 1, 1, r);
  }
  function ball(g, c, x, y, z, w, h = w, d = w, r) {
    part(g, sphere, c, x, y, z, w, h, d, r);
  }
  function dot(g, x, y, z, s, l = 0, c = 0xffecae) {
    part(g, pebble, c, x, y, z, s, s, s, null, l);
  }
  function cyl(g, c, x, y, z, r, h, rt = r, N = 20, rot) {
    let k = 'c' + N + ':' + rt / r;
    part(g, (cache[k] ??= new T.CylinderGeometry(rt / r, 1, 1, N)), c, x, y, z, r, h, r, rot);
  }
  function rod(g, c, a, b, r, sq = false) {
    let d = b.clone().sub(a),
      p = a.clone().lerp(b, 0.5),
      l = d.length(),
      q = new T.Quaternion().setFromUnitVectors(up, d.normalize());
    if (sq) box(g, c, p.x, p.y, p.z, r * 2, l, r * 2, q);
    else cyl(g, c, p.x, p.y, p.z, r, l, r, 7, q);
  }
  function ring(g, c, x, y, z, r, d, horiz = false) {
    let k = 't' + r + ':' + d;
    part(
      g,
      (cache[k] ??= new T.TorusGeometry(r, d, 7, 72)),
      c,
      x,
      y,
      z,
      1,
      1,
      1,
      horiz ? [Math.PI / 2, 0, 0] : null
    );
  }
  function star(g, c, x, y, z, r) {
    let shape = new T.Shape();
    each(10, (i, a) => {
      let rad = i % 2 ? 0.48 : 1;
      shape[i ? 'lineTo' : 'moveTo'](rad * sin(a), rad * cos(a));
    });
    part(
      g,
      (cache.star ??= new T.ExtrudeGeometry(shape, {
        depth: 0.08,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 1
      })),
      c,
      x,
      y,
      z,
      r,
      r,
      r
    );
  }
  return {
    bulbs,
    bake,
    group,
    land,
    up,
    cube,
    sphere,
    pebble,
    part,
    box,
    rounded,
    ball,
    dot,
    cyl,
    rod,
    ring,
    star
  };
}
