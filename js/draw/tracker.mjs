/* The sequence tracker under the figure: DNA, pre-mRNA, mRNA and protein, all from the model, aligned. */
import { GENE } from '../gene.mjs';
import { complementDNA } from '../model.mjs';
import { esc } from './svg.mjs';

const span = (ch, cls) => `<span class="${cls}">${esc(ch)}</span>`;
const promoterCols = GENE.promoter.dna.length + 3; // promoter + " … "

function dnaRow(g, strand, hlIndex) {
  const pro = strand === 'coding' ? GENE.promoter.dna : complementDNA(GENE.promoter.dna);
  const seq = strand === 'coding' ? GENE.parts.map(p => p.dna).join('') : g.template;
  const body = [...seq].map((b, i) => {
    const kind = g.preKinds[i];
    const shown = strand === 'coding' && kind === 'intron' ? b.toLowerCase() : b.toUpperCase();
    return span(shown, `b-${b.toUpperCase()} k-${kind}${i === hlIndex ? ' hl' : ''}`);
  }).join('');
  return `${span(pro, 'k-promoter')} … ${body}`;
}

function preRow(g, sc) {
  const n = sc.step === 1 ? sc.rnaLen : g.preMRNA.length;
  const pad = ' '.repeat(promoterCols);
  const body = [...g.preMRNA.slice(0, n)].map((b, i) => span(g.preKinds[i] === 'intron' ? b.toLowerCase() : b, `b-${b} k-${g.preKinds[i]}${sc.step === 1 && i === n - 1 ? ' hl' : ''}`)).join('');
  return pad + body;
}

function codonGroups(g) {
  const utr5 = g.matureNoTail.slice(0, g.startIndex);
  const cds = [...g.codons, g.stopCodon];
  const after = g.mature.slice(g.stopIndex + 3);
  return { utr5, cds, after };
}

function mRow(g, sc) {
  const { utr5, cds, after } = codonGroups(g);
  const hl = sc.step === 5 ? sc.cycle : sc.step === 4 && sc.lsu > 0 ? 0 : sc.step === 6 ? cds.length - 1 : -1;
  const cod = cds.map((c, i) => span(c, `codon${i === hl ? ' hl' : ''}${i === cds.length - 1 ? ' stop' : ''}`)).join(' ');
  return `${span('cap-', 'k-cap')}${span(utr5, 'k-utr5')} ${cod} ${span(after, 'k-utr3')}`;
}

function protRow(g, sc) {
  const { utr5 } = codonGroups(g);
  const n = sc.step >= 4 ? sc.chainLen : 0;
  const pad = ' '.repeat(4 + utr5.length + 1);
  const names = g.proteinNames.map((a, i) => (i < n ? span(a, `aa${i === n - 1 && sc.step < 7 ? ' hl' : ''}`) : span('···', 'aa-wait'))).join(' ');
  return `${pad}${names} ${span('stop', 'aa-wait')}`;
}

export function trackerHTML(g, sc) {
  const polAt = sc.step === 1 ? Math.min(g.preMRNA.length - 1, sc.rnaLen) : -1;
  const rows = [
    ['Coding DNA', "5'", dnaRow(g, 'coding', -1), "3'"],
    ['Template DNA', "3'", dnaRow(g, 'template', polAt), "5'"],
  ];
  if (sc.step >= 1) rows.push(['pre-mRNA', "5'", preRow(g, sc), "3'"]);
  if (sc.step >= 3 || (sc.step === 2 && sc.tail >= 1)) rows.push(['mRNA', "5'", mRow(g, sc), "3'"]);
  if (sc.step >= 4) rows.push(['Protein', 'N', protRow(g, sc), 'C']);
  return `<table><tbody>${rows.map(([name, l, body, r]) => `<tr><th>${name}</th><td class="end">${l}</td><td class="seq">${body}</td><td class="end">${r}</td></tr>`).join('')}</tbody></table>`;
}
