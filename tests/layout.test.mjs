import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bpX, txRnaPos, ntX, codonX, D } from '../js/layout.mjs';
import { buildGene } from '../js/model.mjs';
import { GENE } from '../js/gene.mjs';
import { foldSegments } from '../js/draw/fold.mjs';
import { rnaItems } from '../js/draw/rna.mjs';
import { sceneAt } from '../js/timeline.mjs';

const g = buildGene(GENE);

test('RNA in the hybrid sits exactly over the template base it copies', () => {
  for (const len of [3, 10, 40, g.preMRNA.length]) {
    for (let i = Math.max(0, len - 8); i < len; i++) {
      const p = txRnaPos(i, len, len, 1);
      assert.ok(p.paired, `nt ${i} paired`);
      assert.equal(p.x, bpX(i));
    }
  }
});

test('the RNA 3\' end is always at the polymerase while transcribing', () => {
  for (let k = 1; k <= 40; k++) {
    const sc = sceneAt(g, 1, k / 40);
    const { items } = rnaItems(g, sc);
    if (!items.length) continue;
    const newest = items[items.length - 1];
    assert.equal(newest.x, bpX(sc.rnaLen - 1));
  }
});

test('the mRNA laid out for translation reads the mature sequence 5\'->3\' left to right', () => {
  const { items } = rnaItems(g, sceneAt(g, 5, 0.5));
  assert.equal(items.map(i => i.b).join(''), g.mature);
  items.forEach((it, j) => assert.equal(it.x, ntX(j)));
});

test('each codon centre lines up with its three mRNA bases', () => {
  g.codons.forEach((c, i) => {
    const first = g.startIndex + 3 * i;
    assert.equal(codonX(g, i), ntX(first + 1));
    assert.equal(ntX(first + 1) - ntX(first), D);
  });
});

test('schematic strands point N->C and neighbours run antiparallel', () => {
  const segs = foldSegments();
  const strands = segs.filter(s => s.kind === 'strand');
  assert.equal(strands.length, 3);
  for (let i = 0; i < segs.length - 1; i++) {
    const s = segs[i];
    if (s.kind !== 'strand') continue;
    const next = segs[i + 1];
    // the next segment (towards C) starts at the strand's arrow end
    assert.ok(Math.abs(next.pts[0][1] - s.to) < 10, `strand at x=${s.x} arrow is at its C-terminal end`);
  }
  strands.slice(1).forEach((s, i) => assert.notEqual(Math.sign(s.to - s.from), Math.sign(strands[i].to - strands[i].from)));
});
