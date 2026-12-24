import test from 'node:test';
import assert from 'node:assert/strict';
import { ART_PRESETS, createArtJob, fanSlot, hashString, hexToRgb, paintArt, rng } from '../site/folder-art.js';

test('the generated artwork keeps its palette and finishes in a few frames', () => {
  const recipe = ART_PRESETS.dusk;
  const job = createArtJob(64, 48, recipe, 7);
  assert.equal(job.width, 64);
  assert.equal(job.height, 48);
  assert.equal(job.pixels.length, 64 * 48 * 4);
  let steps = 0;
  while (!job.step(4)) steps += 1;
  assert.ok(steps >= 1 && steps < 40, `painted over ${steps} frames`);
  const opaque = Array.from({ length: 12 }, (_, index) => job.pixels[index * 4 + 3]);
  assert.ok(opaque.every(alpha => alpha === 255), 'every pixel is opaque');
  const colors = new Set();
  for (let i = 0; i < 64 * 48; i += 7) {
    colors.add(`${job.pixels[i * 4]},${job.pixels[i * 4 + 1]},${job.pixels[i * 4 + 2]}`);
  }
  assert.ok(colors.size > 8, 'the field spans more than one colour');
});

test('every preset is a usable recipe and recipes fall back to sane defaults', () => {
  for (const [name, recipe] of Object.entries(ART_PRESETS)) {
    assert.ok(recipe.colors.length >= 2, name);
    assert.ok(['marble', 'streak'].includes(recipe.style), name);
    const job = createArtJob(8, 8, recipe, 1);
    assert.equal(job.step(400), true, name);
  }
  const sparse = createArtJob(6, 6, { style: 'marble', colors: ['#000'] }, 2);
  assert.equal(sparse.step(400), true);
});

test('seeds and names map deterministically, so a folder keeps its print', () => {
  assert.equal(hashString('7th dec Night'), hashString('7th dec Night'));
  assert.notEqual(hashString('7th dec Night'), hashString('4th December Night'));
  const a = rng(42);
  const b = rng(42);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
  assert.deepEqual(hexToRgb('#c2433f'), [194, 67, 63]);
  assert.deepEqual(hexToRgb('#fff'), [255, 255, 255]);
  assert.deepEqual(hexToRgb('not-a-colour'), [128, 128, 128]);
});

test('the fan spreads files evenly and centres a single file', () => {
  assert.equal(fanSlot(0, 1), 0);
  assert.deepEqual([0, 1, 2].map(index => fanSlot(index, 3)), [-1, 0, 1]);
  assert.equal(fanSlot(0, 2), -1);
  assert.equal(fanSlot(1, 2), 1);
});

test('the shared painter caches identical requests', async () => {
  const canvas = { width: 0, height: 0, getContext: () => ({ putImageData() {} }) };
  const original = {
    document: globalThis.document,
    performance: globalThis.performance,
    requestAnimationFrame: globalThis.requestAnimationFrame,
    ImageData: globalThis.ImageData,
  };
  globalThis.document = { createElement: () => canvas };
  globalThis.requestAnimationFrame = callback => setTimeout(callback, 0);
  globalThis.ImageData = class {
    constructor(pixels, width, height) {
      Object.assign(this, { pixels, width, height });
    }
  };
  try {
    const first = paintArt('ember', 5, 16, 12, 0);
    const second = paintArt('ember', 5, 16, 12, 0);
    assert.equal(first, second);
    assert.equal(await first, canvas);
  } finally {
    globalThis.document = original.document;
    globalThis.performance = original.performance ?? globalThis.performance;
    globalThis.requestAnimationFrame = original.requestAnimationFrame ?? globalThis.requestAnimationFrame;
    globalThis.ImageData = original.ImageData ?? globalThis.ImageData;
  }
});
