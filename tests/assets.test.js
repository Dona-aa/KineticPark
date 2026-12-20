import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { buildModel, disposeModel } from '../src/lib/scene/model.js';
import { createRandom } from '../src/lib/scene/math.js';

test('All three fonts match the decoded HTML data URIs', () => {
  const original = {
    'DMSans_400Regular.ttf': '5caa620970d84fb3258ac4b7771273be7f67472e550c066d0a542ec9f827ed8c',
    'DMSans_700Bold.ttf': 'ef888e788d4b00bd150ae867c78d3471bc9c03d92b6c0104c78974c4d3b2ba29',
    'Fraunces_700Bold.ttf': 'f57c4f83cc522b0a0fd2057700e5d372f4bcb1d6221feab8d78995bf5d02e064'
  };
  for (const [file, hash] of Object.entries(original)) {
    const bytes = readFileSync(new URL('../static/fonts/' + file, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hash);
  }
});

test('Batched scene topology matches the single-file miniature', () => {
  const model = buildModel(createRandom());
  let meshes = 0,
    vertices = 0,
    triangles = 0;
  model.scene.traverse((node) => {
    if (!node.isMesh) return;
    meshes++;
    vertices += node.geometry.attributes.position.count;
    triangles += node.geometry.index.count / 3;
  });
  assert.deepEqual(
    { meshes, vertices, triangles },
    { meshes: 53, vertices: 162974, triangles: 105156 }
  );
  disposeModel(model);
});
