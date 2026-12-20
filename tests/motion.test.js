import test from 'node:test';
import assert from 'node:assert/strict';
import { buildModel, disposeModel } from '../src/lib/scene/model.js';
import { createRandom, each } from '../src/lib/scene/math.js';
import { buildProfile, timeAt } from '../src/lib/animation/coaster.js';
import { createFireworks } from '../src/lib/animation/fireworks.js';

const random = createRandom();
const model = buildModel(random);
const points = each(361, (i) => model.trackSample(i / 360));
test('The original model has twelve cabins, four cars, eight horses and two gates', () => {
  assert.deepEqual(
    [model.cabins.length, model.cars.length, model.horses.length, model.gates.length],
    [12, 4, 8, 2]
  );
  assert.ok(points[0].p.distanceTo(points[360].p) < 1e-8);
});
test('Every timing profile maps the full circuit to increasing WAAPI offsets', () => {
  for (const curve of ['steady', 'gravity', 'ease']) {
    for (const zone of [null, 0, 0.35, 0.99]) {
      for (const kind of ['slow', 'boost']) {
        const offsets = buildProfile(points, curve, zone, kind);
        assert.equal(offsets.length, 361);
        assert.equal(timeAt(offsets, 0), 0);
        assert.equal(timeAt(offsets, 1), 1);
        assert.ok(offsets.every((v, i) => !i || v > offsets[i - 1]));
        assert.equal(timeAt(offsets, 0.5), offsets[180]);
      }
    }
  }
});
test('Slow motion lengthens and turbo shortens time on the selected rail', () => {
  const duration = (kind) => {
    const offsets = buildProfile(points, 'steady', 0.5, kind);
    return timeAt(offsets, 0.52) - timeAt(offsets, 0.48);
  };
  assert.ok(duration('slow') > 0.04);
  assert.ok(duration('boost') < 0.04);
});
test('A show retains 34 scheduled fireworks plus up to 18 user launches', () => {
  const show = createFireworks(() => ({ pause() {}, cancel() {} }), random.rand);
  assert.equal(show.count, 34);
  for (let i = 0; i < 25; i++) show.add(0.55, 0.2, 9000);
  assert.equal(show.count, 52);
  show.reset();
  assert.equal(show.count, 34);
});
test.after(() => disposeModel(model));
