/* Pure biology model: every letter and amino acid on the page comes from these functions.
   No drawing code here; tests/model.test.mjs checks each rule against docs/spec.md. */

const BASES = 'TCAG';
const AA_BY_INDEX = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'; // standard code, NCBI table 1

export const CODE = Object.freeze(Object.fromEntries(
  [...AA_BY_INDEX].map((aa, i) => {
    const codon = BASES[i >> 4] + BASES[(i >> 2) & 3] + BASES[i & 3];
    return [codon.replace(/T/g, 'U'), aa];
  }),
));

export const AA3 = Object.freeze({
  A: 'Ala', R: 'Arg', N: 'Asn', D: 'Asp', C: 'Cys', Q: 'Gln', E: 'Glu', G: 'Gly', H: 'His', I: 'Ile',
  L: 'Leu', K: 'Lys', M: 'Met', F: 'Phe', P: 'Pro', S: 'Ser', T: 'Thr', W: 'Trp', Y: 'Tyr', V: 'Val',
});

const DNA_PAIR = Object.freeze({ A: 'T', T: 'A', G: 'C', C: 'G' });
const RNA_PAIR = Object.freeze({ A: 'U', U: 'A', G: 'C', C: 'G' });
const DNA_TO_RNA_PARTNER = Object.freeze({ A: 'U', T: 'A', G: 'C', C: 'G' });

export function translateCodon(codon) {
  const aa = CODE[codon.toUpperCase()];
  if (!aa) throw new Error(`Not a codon: ${codon}`);
  return aa;
}

export function complementDNA(seq) {
  return [...seq.toUpperCase()].map(b => {
    if (!DNA_PAIR[b]) throw new Error(`Not a DNA base: ${b}`);
    return DNA_PAIR[b];
  }).join('');
}

/** Template strand written 3'->5' so each base sits under its partner on the coding strand. */
export const templateOf = coding => complementDNA(coding);

/** RNA made on a template (given 3'->5'), returned 5'->3'. */
export function transcribe(template35) {
  return [...template35.toUpperCase()].map(b => {
    if (!DNA_TO_RNA_PARTNER[b]) throw new Error(`Not a DNA base: ${b}`);
    return DNA_TO_RNA_PARTNER[b];
  }).join('');
}

/** Does RNA base a pair with base b (an RNA base, or a DNA template base)? Watson-Crick only. */
export function pairsRNA(a, b) {
  const x = a.toUpperCase();
  const y = b.toUpperCase();
  return RNA_PAIR[x] === y || DNA_TO_RNA_PARTNER[y] === x;
}

/** tRNA anticodon, written 5'->3' as in textbooks. */
export function anticodonOf(codon) {
  return [...codon.toUpperCase()].reverse().map(b => RNA_PAIR[b]).join('');
}

/** Join pieces, removing those at intronIdx. Each intron must start GU and end AG. */
export function splice(pieces, intronIdx) {
  for (const i of intronIdx) {
    const s = pieces[i].toUpperCase();
    if (!s.startsWith('GU')) throw new Error(`Intron ${i} must start with GU`);
    if (!s.endsWith('AG')) throw new Error(`Intron ${i} must end with AG`);
  }
  return pieces.filter((_, i) => !intronIdx.includes(i)).join('');
}

const toRNA = dna => dna.toUpperCase().replace(/T/g, 'U');

function readFrame(mrna, startIndex) {
  const codons = [];
  let stopCodon = null;
  for (let i = startIndex; startIndex >= 0 && i + 3 <= mrna.length; i += 3) {
    const c = mrna.slice(i, i + 3);
    if (translateCodon(c) === '*') { stopCodon = c; break; }
    codons.push(c);
  }
  return { codons, stopCodon };
}

/** Everything the page shows, derived from the gene. */
export function buildGene(gene) {
  const parts = gene.parts;
  const coding = parts.map(p => p.dna.toUpperCase()).join('');
  const template = templateOf(coding);
  const preMRNA = transcribe(template);
  const offsets = parts.reduce((acc, p) => [...acc, acc[acc.length - 1] + p.dna.length], [0]);
  const preKinds = parts.flatMap(p => [...p.dna].map(() => p.kind));

  const kept = parts.filter(p => p.kind !== 'downstream');
  const intronIdx = kept.map((p, i) => (p.kind === 'intron' ? i : -1)).filter(i => i >= 0);
  const matureNoTail = splice(kept.map(p => toRNA(p.dna)), intronIdx);
  const tail = 'A'.repeat(gene.polyATailShown);
  const matureKinds = [
    ...kept.filter(p => p.kind !== 'intron').flatMap(p => [...p.dna].map(() => p.kind)),
    ...[...tail].map(() => 'polyA'),
  ];

  const startIndex = matureNoTail.indexOf('AUG');
  const { codons, stopCodon } = readFrame(matureNoTail, startIndex);
  const protein = codons.map(translateCodon);
  const intronPart = parts.findIndex(p => p.kind === 'intron');
  return Object.freeze({
    coding, template, preMRNA, preKinds, matureNoTail, matureKinds,
    mature: matureNoTail + tail,
    startIndex, codons, protein, stopCodon,
    proteinNames: protein.map(a => AA3[a]),
    anticodons: codons.map(anticodonOf),
    stopIndex: startIndex + codons.length * 3,
    polyASignal: matureNoTail.indexOf('AAUAAA'),
    intronRange: intronPart >= 0 ? [offsets[intronPart], offsets[intronPart + 1]] : null,
    cleaveAt: offsets[parts.findIndex(p => p.kind === 'downstream')],
  });
}

/** Problems with a gene, as sentences. Empty means every rule holds. */
export function validateGene(gene) {
  const errors = [];
  const exons = gene.parts.filter(p => p.kind === 'exon');
  gene.parts.filter(p => p.kind === 'intron').forEach(p => {
    const s = p.dna.toUpperCase();
    if (!s.startsWith('GT')) errors.push('Intron must start with GU (GT in DNA)');
    if (!s.endsWith('AG')) errors.push('Intron must end with AG');
  });
  if (!exons.length) errors.push('Gene has no exons');
  if (errors.length) return errors;
  const g = buildGene(gene);
  if (g.startIndex < 0) errors.push('No AUG start codon');
  const lastExon = toRNA(exons[exons.length - 1].dna);
  const lastExonEnd = g.matureNoTail.indexOf(lastExon) + lastExon.length;
  if (!['UAA', 'UAG', 'UGA'].includes(lastExon.slice(-3))) errors.push('Last exon must end with a stop codon');
  else if (g.stopIndex + 3 !== lastExonEnd) errors.push('Reading frame must reach the stop codon at the end of the last exon');
  if (g.polyASignal < 0 || g.polyASignal < g.stopIndex) errors.push("3' UTR needs an AAUAAA signal after the stop");
  return errors;
}
