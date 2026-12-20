import * as T from 'three';

import { createGeometry } from './geometry.js';
import { buildGround } from './ground.js';
import { buildWheel } from './wheel.js';
import { buildCoaster } from './coaster.js';
import { buildCarousel } from './carousel.js';
export function buildModel(random) {
  const scene = new T.Scene();
  const geometry = createGeometry(scene);
  const model = {
    scene,
    land: geometry.land,
    bulbs: geometry.bulbs,
    ...buildGround(scene, geometry, random),
    ...buildWheel(scene, geometry),
    ...buildCoaster(scene, geometry),
    ...buildCarousel(scene, geometry)
  };
  geometry.bake();
  return model;
}
export function disposeModel({ scene }) {
  const materials = new Set();
  scene.traverse((node) => {
    if (node.isMesh) {
      node.geometry.dispose();
      materials.add(node.material);
    }
  });
  materials.forEach((m) => m.dispose());
  scene.clear();
}
