import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sceneAt } from '../js/timeline.mjs';
import { STEPS } from '../js/steps.mjs';
import { buildGene } from '../js/model.mjs';
import { GENE } from '../js/gene.mjs';

const g = buildGene(GENE);

function run(stepIds, fn) {
  const out = [];
  STEPS.forEach((st, i) => {
    if (stepIds && !stepIds.includes(st.id)) return;
    for (let k = 0; k <= 200; k++) out.push(fn(sceneAt(g, i, k / 200)));
  });
  return out;
}
const nonDecreasing = (xs, name) => xs.forEach((x, i) => {
  if (i) assert.ok(x >= xs[i - 1] - 1e-9, `${name} went backwards at sample ${i}: ${xs[i - 1]} -> ${x}`);
});

test('every step has words and a duration', () => {
  assert.equal(STEPS.length, 8);
  for (const s of STEPS) {
    assert.ok(s.title && s.note && s.done && s.active && s.dur > 0, s.id);
  }
});

test('polymerase only moves forward and RNA only grows', () => {
  nonDecreasing(run(null, s => s.polPos), 'polPos');
  nonDecreasing(run(null, s => s.rnaLen), 'rnaLen');
  const end = sceneAt(g, 1, 1);
  assert.equal(end.rnaLen, g.preMRNA.length);
});

test('the ribosome only moves 5\'->3\' and the chain only grows', () => {
  nonDecreasing(run(['start', 'elongate', 'terminate', 'fold'], s => s.pCodon), 'pCodon');
  nonDecreasing(run(['start', 'elongate', 'terminate', 'fold'], s => s.chainLen), 'chainLen');
});

test('elongation ends with the last amino acid in the P site and the stop codon next', () => {
  const end = sceneAt(g, 5, 1);
  assert.equal(end.pCodon, g.codons.length - 1);
  assert.equal(end.chainLen, g.protein.length);
  // codon after the P site is the stop codon
  const aStart = g.startIndex + (end.pCodon + 1) * 3;
  assert.equal(g.matureNoTail.slice(aStart, aStart + 3), g.stopCodon);
});

test('each elongation cycle adds exactly one amino acid, before the ribosome moves', () => {
  const n = g.codons.length - 1;
  for (let c = 0; c < n; c++) {
    const before = sceneAt(g, 5, (c + 0.3) / n);
    const after = sceneAt(g, 5, (c + 0.55) / n);
    assert.equal(after.chainLen - before.chainLen, 1, `cycle ${c}`);
    assert.equal(Math.floor(before.pCodon), Math.floor(after.pCodon), 'no move during peptide bond');
  }
});
