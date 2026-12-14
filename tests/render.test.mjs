import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildGene } from '../js/model.mjs';
import { GENE } from '../js/gene.mjs';
import { STEPS } from '../js/steps.mjs';
import { sceneAt } from '../js/timeline.mjs';
import { drawScene, cameraTarget } from '../js/scene.mjs';
import { drawWindow } from '../js/draw/window.mjs';
import { trackerHTML } from '../js/draw/tracker.mjs';

const g = buildGene(GENE);

test('every frame of a full run draws without errors or NaN', () => {
  STEPS.forEach((_, i) => {
    for (let k = 0; k <= 50; k++) {
      const sc = sceneAt(g, i, k / 50);
      const svg = drawScene(g, sc, k * 0.1, true) + drawWindow(g, sc) + trackerHTML(g, sc);
      assert.ok(!/NaN|undefined/.test(svg), `step ${i + 1} at ${k * 2}%`);
      const cam = cameraTarget(g, sc, false);
      assert.ok([cam.cx, cam.cy, cam.w].every(Number.isFinite), `camera step ${i + 1}`);
    }
  });
});
