/* The close-up window beside the figure: the molecular detail of the current step, drawn from the model. */
import { COLORS, baseTile, text, line, bead, f } from './svg.mjs';
import { anticodonOf, complementDNA } from '../model.mjs';
import { GENE } from '../gene.mjs';

const VB = '0 0 400 230';
const wrap = (title, body) => `<svg viewBox="${VB}" role="img" aria-label="${title}"><rect width="400" height="230" rx="14" fill="#fbfaf7"/>`
  + text(200, 20, title, { size: 14, weight: 800 }) + body + '</svg>';

function row(seq, x0, y, { up = false, step = 22, hl = -1 } = {}) {
  return [...seq].map((b, i) => `<g transform="translate(${f(x0 + i * step)},${y}) scale(1.6)">${baseTile(0, 0, b, { up, hl: i === hl })}</g>`).join('');
}
const pairs = (n, x0, y1, y2, step = 22) => Array.from({ length: n }, (_, i) => line(x0 + i * step, y1, x0 + i * step, y2, '#9aa3ae', 1.4, 'stroke-dasharray="2 2"')).join('');

function initiate() {
  return wrap('Promoter: TATA box', row(GENE.promoter.dna, 134, 112) + row(complementDNA(GENE.promoter.dna), 134, 146, { up: true })
    + `<path d="M150,90 q0,-44 66,-44 q66,0 66,44 q-20,-18 -66,-18 q-46,0 -66,18 z" fill="${COLORS.tfiid}" stroke="#5b4791" stroke-width="2"/>`
    + text(216, 62, 'TBP (part of TFIID)', { size: 12, weight: 800, fill: '#fff' })
    + text(66, 112, "5'", { size: 13, weight: 800, fill: COLORS.dna }) + text(66, 146, "3'", { size: 13, weight: 800, fill: COLORS.dna })
    + text(200, 186, 'TBP binds the TATA box about 25 bp upstream of +1,', { size: 12, weight: 600 })
    + text(200, 204, 'and positions RNA polymerase II at the start site.', { size: 12, weight: 600 }));
}

function transcribe(g, sc) {
  const k = Math.min(sc.rnaLen, g.preMRNA.length - 1);
  const from = Math.max(0, k - 5);
  const tmpl = g.template.slice(from, from + 7);
  const rna = g.preMRNA.slice(from, k);
  const incoming = g.preMRNA[k];
  const x0 = 120;
  return wrap('Active site: base pairing', text(70, 168, "3'", { size: 13, weight: 800, fill: COLORS.dna }) + text(x0 + 7 * 22 + 6, 168, "5'", { size: 13, weight: 800, fill: COLORS.dna })
    + row(tmpl, x0, 168, { up: true, hl: k - from })
    + row(rna, x0, 128) + pairs(rna.length, x0, 140, 155)
    + text(70, 128, "5'", { size: 13, weight: 800, fill: COLORS.rna }) + text(x0 + (rna.length) * 22 - 6, 104, "3' end grows", { size: 11, weight: 800, fill: COLORS.rna })
    + `<g transform="translate(${x0 + (k - from) * 22 + 46},78) scale(1.6)">${baseTile(0, 0, incoming)}</g>`
    + text(x0 + (k - from) * 22 + 66, 78, `${incoming}TP in`, { size: 12, weight: 800, anchor: 'start' })
    + text(x0 + (k - from) * 22 + 66, 96, 'PPi out', { size: 11, weight: 700, fill: '#8a6d10', anchor: 'start' })
    + text(200, 200, `Template ${g.template[k]} pairs with ${incoming}${g.template[k] === 'A' ? ' (U, not T, in RNA)' : ''}.`, { size: 12, weight: 600 })
    + text(200, 216, "RNA is built 5'→3' from ATP, GTP, CTP and UTP.", { size: 12, weight: 600 }));
}

function processView(g, sc) {
  const box = (x, w, c, label) => `<rect x="${x}" y="88" width="${w}" height="22" rx="5" fill="${c}"/>` + text(x + w / 2, 99, label, { size: 11, weight: 800, fill: '#fff' });
  const done = sc.splice >= 0.85;
  const top = `<circle cx="34" cy="99" r="12" fill="${COLORS.cap}"/>` + text(34, 99, 'm⁷G', { size: 8, weight: 800, fill: '#fff' })
    + box(50, 70, '#2f7f9e', 'exon 1') + (done ? '' : box(124, 110, '#a7adb6', 'GU … A … AG')) + box(done ? 124 : 238, 70, '#2f7f9e', 'exon 2')
    + (sc.tail > 0 ? box(done ? 198 : 312, 70, '#c2410c', 'AAAA…') : '');
  return wrap('mRNA processing', top
    + text(200, 140, done ? 'Intron removed; exons joined exactly at GU / AG.' : 'Intron: GU at 5\' end, branch-point A, AG at 3\' end.', { size: 12, weight: 600 })
    + text(200, 160, '5\' cap: 7-methylguanosine, 5\'–5\' triphosphate link.', { size: 12, weight: 600 })
    + text(200, 180, 'Poly-A tail: added after cutting past AAUAAA;', { size: 12, weight: 600 })
    + text(200, 196, 'poly-A polymerase uses no template.', { size: 12, weight: 600 }));
}

function exportView() {
  return wrap('Through the nuclear pore', `<rect x="40" y="50" width="320" height="16" fill="${COLORS.membrane}"/><rect x="40" y="120" width="320" height="16" fill="${COLORS.membrane}"/>`
    + `<rect x="170" y="44" width="60" height="98" fill="#fbfaf7"/><rect x="164" y="44" width="10" height="98" rx="4" fill="#7f95b8"/><rect x="226" y="44" width="10" height="98" rx="4" fill="#7f95b8"/>`
    + `<path d="M200,190 C200,150 200,120 200,40" stroke="${COLORS.rna}" stroke-width="4" fill="none"/><circle cx="200" cy="40" r="10" fill="${COLORS.cap}"/>`
    + text(250, 30, "cap (5') end leads", { size: 12, weight: 800, anchor: 'start' }) + text(60, 172, 'nucleus', { size: 12, weight: 700, fill: COLORS.soft, anchor: 'start' })
    + text(60, 34, 'cytoplasm', { size: 12, weight: 700, fill: COLORS.soft, anchor: 'start' })
    + text(200, 214, 'Only processed mRNA is exported.', { size: 12, weight: 600 }));
}

function startView(g) {
  const ctx = g.matureNoTail.slice(g.startIndex - 6, g.startIndex + 4);
  return wrap('Start codon in Kozak context', row(ctx, 92, 100, { up: true }) + row([...anticodonOf('AUG')].reverse().join(''), 92 + 6 * 22, 136)
    + pairs(3, 92 + 6 * 22, 112, 126)
    + text(66, 100, "5'", { size: 13, weight: 800, fill: COLORS.rna }) + text(92 + 6 * 22 + 70, 136, "5'", { size: 12, weight: 800, fill: COLORS.trna, anchor: 'start' })
    + text(92 + 6 * 22 - 14, 136, "3'", { size: 12, weight: 800, fill: COLORS.trna, anchor: 'end' })
    + `<rect x="${92 + 6 * 22 - 12}" y="82" width="68" height="34" rx="6" fill="none" stroke="#111" stroke-width="1.6"/>`
    + text(200, 172, "Met-tRNAi anticodon 3'-UAC-5' pairs with AUG.", { size: 12, weight: 600 })
    + text(200, 190, 'The 40S subunit scans from the cap and starts', { size: 12, weight: 600 })
    + text(200, 206, `at the first AUG in good context (${ctx}).`, { size: 12, weight: 600 }));
}

function elongateView(g, sc) {
  const c = Math.max(1, sc.cycle || 1);
  const codon = g.codons[c];
  const ac35 = [...anticodonOf(codon)].reverse().join('');
  return wrap(`A site: codon ${c + 1} of ${g.codons.length + 1}`, row(codon, 156, 112, { up: true }) + row(ac35, 156, 150) + pairs(3, 156, 124, 138)
    + text(126, 112, "5'", { size: 13, weight: 800, fill: COLORS.rna }) + text(228, 112, "3'", { size: 13, weight: 800, fill: COLORS.rna })
    + text(126, 150, "3'", { size: 13, weight: 800, fill: COLORS.trna }) + text(228, 150, "5'", { size: 13, weight: 800, fill: COLORS.trna })
    + `<g transform="translate(300,130)">${bead(0, 0, g.protein[c], g.proteinNames[c], { r: 18 })}</g>`
    + text(300, 162, g.proteinNames[c], { size: 12, weight: 800 })
    + text(200, 52, `mRNA codon 5'-${codon}-3'  ·  tRNA anticodon 5'-${anticodonOf(codon)}-3'`, { size: 12, weight: 700 })
    + text(200, 196, 'Energy per amino acid: ATP (2 bonds) to charge the', { size: 12, weight: 600 })
    + text(200, 212, 'tRNA, GTP for eEF1A, GTP for eEF2.', { size: 12, weight: 600 }));
}

function terminateView(g) {
  return wrap('Stop codon: no tRNA', row(g.stopCodon, 156, 120, { up: true })
    + `<path d="M162,102 v-56 q0,-12 22,-12 q22,0 22,12 v56 z" fill="${COLORS.rf}"/>` + text(184, 68, 'eRF1', { size: 12, weight: 800, fill: '#fff' })
    + text(126, 120, "5'", { size: 13, weight: 800, fill: COLORS.rna }) + text(228, 120, "3'", { size: 13, weight: 800, fill: COLORS.rna })
    + text(200, 164, 'UAA, UAG and UGA are read by release factor', { size: 12, weight: 600 })
    + text(200, 180, 'eRF1, a protein shaped like a tRNA.', { size: 12, weight: 600 })
    + text(200, 200, 'The chain is released by hydrolysis.', { size: 12, weight: 600 }));
}

function foldView() {
  return wrap('α-helix: hydrogen bonds', `<path d="M60,150 l40,-50 l40,50 l40,-50 l40,50 l40,-50 l40,50" fill="none" stroke="#2f8a7e" stroke-width="6" stroke-linejoin="round"/>`
    + line(100, 100, 260, 100, '#c45a8a', 2, 'stroke-dasharray="4 3"')
    + text(100, 86, 'C=O (n)', { size: 11, weight: 800 }) + text(260, 86, 'N–H (n+4)', { size: 11, weight: 800 })
    + text(200, 176, 'Right-handed; 3.6 residues per turn.', { size: 12, weight: 600 })
    + text(200, 194, 'β-strands are drawn as arrows pointing N→C;', { size: 12, weight: 600 })
    + text(200, 210, 'neighbouring strands here run antiparallel.', { size: 12, weight: 600 }));
}

export function drawWindow(g, sc) {
  switch (sc.step) {
    case 0: return initiate();
    case 1: return transcribe(g, sc);
    case 2: return processView(g, sc);
    case 3: return exportView();
    case 4: return startView(g);
    case 5: return elongateView(g, sc);
    case 6: return terminateView(g);
    default: return foldView();
  }
}
