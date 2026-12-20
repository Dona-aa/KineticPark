import test from 'node:test';
import assert from 'node:assert/strict';
import { createRandom } from '../src/lib/scene/math.js';
import { buildModel, disposeModel } from '../src/lib/scene/model.js';
import { software } from '../src/lib/scene/software.js';
import { OrthographicCamera, Vector3 } from 'three';

test('The CPU renderer draws bulbs, scenery and a distinct night frame without WebGL', () => {
  const model = buildModel(createRandom());
  const eye = new Vector3(0.3, 0.5, 1).normalize();
  const camera = new OrthographicCamera(-17, 17, 10, -10, 0.1, 150);
  camera.position.copy(eye).multiplyScalar(52);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  model.scene.updateMatrixWorld();
  let pixels;
  const ctx = {
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: (image) => {
      pixels = Buffer.from(image.data);
    }
  };
  const canvas = { getContext: () => ctx };
  const cpu = software(canvas, camera, eye, model);
  cpu.dimensions(320, 188);
  const view = [0, 0, 0, 20, 0.3, 0.5, 0];
  cpu.render(view, 0);
  const day = pixels;
  assert.ok(day.some((v) => v !== 0));
  cpu.render(view, 0);
  assert.deepEqual(pixels, day);
  cpu.render(view, 1);
  assert.notDeepEqual(pixels, day);
  disposeModel(model);
});
