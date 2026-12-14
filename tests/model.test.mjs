import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CODE, translateCodon, complementDNA, templateOf, transcribe, anticodonOf, pairsRNA,
  splice, buildGene, validateGene,
} from '../js/model.mjs';
import { GENE } from '../js/gene.mjs';

test('standard genetic code: landmark codons', () => {
  const known = { AUG: 'M', UGG: 'W', UUU: 'F', UUC: 'F', GAA: 'E', CUG: 'L', AAA: 'K', GCU: 'A', GGC: 'G',
    UAA: '*', UAG: '*', UGA: '*', AUA: 'I', AGA: 'R', UCU: 'S', CAU: 'H', UGU: 'C' };
  for (const [codon, aa] of Object.entries(known)) assert.equal(translateCodon(codon), aa, codon);
  assert.equal(Object.keys(CODE).length, 64);
  assert.equal(Object.values(CODE).filter(a => a === '*').length, 3);
  assert.equal(new Set(Object.values(CODE).filter(a => a !== '*')).size, 20);
});

test('DNA complement and antiparallel template', () => {
  assert.equal(complementDNA('ATGC'), 'TACG');
  assert.equal(templateOf('ATGGAA'), 'TACCTT'); // written 3'->5' under the coding strand
  assert.throws(() => complementDNA('ATXG'));
});

test('transcription copies the template: RNA equals coding strand with U for T', () => {
  const coding = 'ATGGAACTGAAA';
  const rna = transcribe(templateOf(coding));
  assert.equal(rna, 'AUGGAACUGAAA');
  for (let i = 0; i < rna.length; i++) assert.ok(pairsRNA(rna[i], templateOf(coding)[i]), `pos ${i}`);
});

test('anticodon pairs antiparallel with its codon', () => {
  assert.equal(anticodonOf('AUG'), 'CAU'); // 5'->3'
  assert.equal(anticodonOf('UGG'), 'CCA');
  const codon = 'GCU';
  const ac35 = [...anticodonOf(codon)].reverse().join(''); // 3'->5', aligned under the codon
  for (let i = 0; i < 3; i++) assert.ok(pairsRNA(codon[i], ac35[i]));
});

test('splicing removes an intron only at GU...AG borders', () => {
  assert.equal(splice(['AUG', 'GUAAG', 'GCU'], [1]), 'AUGGCU');
  assert.throws(() => splice(['AUG', 'CUAAG', 'GCU'], [1]), /GU/);
  assert.throws(() => splice(['AUG', 'GUAAC', 'GCU'], [1]), /AG/);
});

test('the teaching gene is valid and gives the expected protein', () => {
  assert.deepEqual(validateGene(GENE), []);
  const g = buildGene(GENE);
  assert.equal(g.protein.join('-'), 'M-E-L-K-A-W-F-G');
  assert.equal(g.proteinNames.join('-'), 'Met-Glu-Leu-Lys-Ala-Trp-Phe-Gly');
  assert.equal(g.stopCodon, 'UAA');
  assert.equal(g.mature.slice(g.startIndex, g.startIndex + 3), 'AUG');
  assert.ok(g.mature.includes('AAUAAA'), 'poly-A signal kept in 3 UTR');
  assert.ok(!g.matureNoTail.endsWith('UUCG'), 'downstream part removed before the tail');
  assert.equal(g.preMRNA.slice(g.cleaveAt), 'UUCG');
  assert.equal(g.preMRNA.slice(...g.intronRange), 'GUAAGUCUAACUUUCAG');
  assert.ok(g.preMRNA.length > g.matureNoTail.length, 'intron and downstream removed');
  // first AUG in the mRNA is the start codon (scanning picks the first one)
  assert.equal(g.matureNoTail.indexOf('AUG'), g.startIndex);
  // every codon has its tRNA anticodon and all pair
  g.codons.forEach((c, i) => {
    const ac35 = [...g.anticodons[i]].reverse().join('');
    for (let k = 0; k < 3; k++) assert.ok(pairsRNA(c[k], ac35[k]), `codon ${i}`);
  });
});

test('validateGene catches broken genes', () => {
  const bad = structuredClone(GENE);
  bad.parts.find(p => p.kind === 'intron').dna = 'ctaagtctaactttcag';
  assert.match(validateGene(bad).join(' '), /GU/);
  const noStop = structuredClone(GENE);
  const ex2 = noStop.parts.filter(p => p.kind === 'exon')[1];
  ex2.dna = ex2.dna.replace(/TAA$/, 'TCA');
  assert.match(validateGene(noStop).join(' '), /stop/i);
});
