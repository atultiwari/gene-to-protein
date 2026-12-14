/* The gene in the nucleus: both DNA strands, gene regions, TFIID, RNA polymerase II, incoming NTPs. */
import { DNA, D, bpX, polX, bubbleAt, txRnaPos } from '../layout.mjs';
import { COLORS, baseTile, text, line, poly, callout, f, lerp } from './svg.mjs';
import { GENE } from '../gene.mjs';

const REGION_COLORS = { utr5: '#9fb4d6', exon: '#2f7f9e', intron: '#b9bec7', utr3: '#9fb4d6', downstream: '#d6dae0' };

function strandYs(x, sc) {
  const o = bubbleAt(x, sc.polPos, sc.bubble * (1 - sc.polGone));
  return { cy: DNA.codingY - DNA.lift * o, ty: DNA.templateY + DNA.drop * o };
}

function backbones(g, sc) {
  const xs = [];
  for (let x = DNA.tss - 6; x <= bpX(g.coding.length) + 20; x += D / 2) xs.push(x);
  const coding = xs.map(x => ({ x, y: strandYs(x, sc).cy }));
  const template = xs.map(x => ({ x, y: strandYs(x, sc).ty }));
  const up = [[18, DNA.codingY], [DNA.tss - 6, DNA.codingY]];
  const upT = [[18, DNA.templateY], [DNA.tss - 6, DNA.templateY]];
  return poly(up, COLORS.dna, 4) + poly(upT, COLORS.dna, 4) + poly(coding, COLORS.dna, 4) + poly(template, COLORS.dna, 4);
}

function promoter() {
  const tiles = [...GENE.promoter.dna].map((b, i) => {
    const x = DNA.tata + i * D + D / 2;
    const t = { A: 'T', T: 'A', G: 'C', C: 'G' }[b];
    return baseTile(x, DNA.codingY + 11, b) + baseTile(x, DNA.templateY - 11, t, { up: true });
  }).join('');
  const brk = `<rect x="122" y="${DNA.codingY - 8}" width="22" height="${DNA.templateY - DNA.codingY + 16}" fill="${COLORS.nucleus}"/>`
    + line(120, DNA.codingY + 7, 128, DNA.codingY - 7, COLORS.dna, 2) + line(138, DNA.codingY + 7, 146, DNA.codingY - 7, COLORS.dna, 2)
    + line(120, DNA.templateY + 7, 128, DNA.templateY - 7, COLORS.dna, 2) + line(138, DNA.templateY + 7, 146, DNA.templateY - 7, COLORS.dna, 2);
  return tiles + brk + text(85, DNA.templateY + 24, 'TATA box', { size: 11, weight: 800, fill: COLORS.soft })
    + text(133, DNA.templateY + 24, '≈25 bp', { size: 9, weight: 600, fill: COLORS.soft });
}

function geneTiles(g, sc) {
  return [...g.coding].map((b, i) => {
    const x = bpX(i);
    const { cy, ty } = strandYs(x, sc);
    const t = g.template[i];
    const hidden = sc.rnaLen > i && txRnaPos(i, sc.rnaLen, sc.polPos, sc.bubble).paired && sc.polGone < 1;
    return baseTile(x, cy + 11, b, { dim: g.preKinds[i] === 'downstream' })
      + baseTile(x, ty - 11, t, { up: true, hl: hidden && i === sc.rnaLen - 1 && sc.step === 1 });
  }).join('');
}

function regions(g) {
  const y = DNA.templateY + 44;
  let i = 0;
  return GENE.parts.map(p => {
    const x0 = bpX(i) - D / 2;
    i += p.dna.length;
    const x1 = bpX(i) - D / 2;
    return `<rect x="${f(x0 + 1)}" y="${y}" width="${f(x1 - x0 - 2)}" height="5" rx="2" fill="${REGION_COLORS[p.kind]}"/>`
      + text((x0 + x1) / 2, y + 15, p.label, { size: 10, weight: 700, fill: COLORS.soft });
  }).join('');
}

function strandLabels(g) {
  const xr = bpX(g.coding.length) + 24;
  return text(10, DNA.codingY, "5'", { size: 12, weight: 800, fill: COLORS.dna })
    + text(xr, DNA.codingY, "3'", { size: 12, weight: 800, fill: COLORS.dna })
    + text(10, DNA.templateY, "3'", { size: 12, weight: 800, fill: COLORS.dna })
    + text(xr, DNA.templateY, "5'", { size: 12, weight: 800, fill: COLORS.dna })
    + text(xr - 14, DNA.codingY - 18, 'coding strand', { size: 11, weight: 700, fill: COLORS.dna, anchor: 'end' })
    + text(xr - 14, DNA.templateY + 18, 'template strand', { size: 11, weight: 700, fill: COLORS.dna, anchor: 'end' });
}

function tssArrow() {
  const x = DNA.tss + 2;
  const y = DNA.codingY - 14;
  return `<path d="M${x},${y} v-22 h16" fill="none" stroke="${COLORS.ink}" stroke-width="1.8"/><path d="M${x + 16},${y - 26} l7,4 l-7,4 z" fill="${COLORS.ink}"/>`
    + text(x - 4, y - 30, '+1', { size: 11, weight: 800, anchor: 'end' });
}

function tfiid(sc) {
  if (!sc.tfiid) return '';
  const op = sc.tfiid * (1 - sc.polGone);
  const dy = (1 - sc.tfiid) * -140;
  const x = DNA.tata + 33;
  const y = DNA.codingY - 4 + dy;
  return `<g opacity="${f(op)}"><path d="M${x - 40},${y} q0,-38 40,-38 q40,0 40,38 q-12,-14 -40,-14 q-28,0 -40,14 z" fill="${COLORS.tfiid}" stroke="#5b4791" stroke-width="1.5"/>`
    + text(x, y - 24, 'TFIID', { size: 11, weight: 800, fill: '#fff' }) + '</g>'
    + callout(x + 30, y - 34, x + 60, y - 64, 'TBP binds the TATA box', { op: op * (sc.step === 0 ? 1 : 0) });
}

function polymerase(g, sc, showLabels) {
  if (!sc.pol) return '';
  const op = sc.pol * (1 - sc.polGone);
  const x = polX(sc.polPos) - 3.5 * D + sc.polGone * 60;
  const y = 384 - (1 - sc.pol) * 170 - sc.polGone * 40;
  const gtf = sc.step === 0 ? `<ellipse cx="${f(x - 70)}" cy="${f(y - 34)}" rx="30" ry="18" fill="${COLORS.factor}" opacity=".8"/>`
    + text(x - 70, y - 34, 'GTFs', { size: 10, weight: 800, fill: '#fff' }) : '';
  return `<g opacity="${f(op)}">${gtf}<ellipse cx="${f(x)}" cy="${f(y)}" rx="84" ry="66" fill="${COLORS.pol}" fill-opacity=".26" stroke="#4157b8" stroke-width="2"/>`
    + `<ellipse cx="${f(x - 20)}" cy="${f(y - 30)}" rx="34" ry="16" fill="#fff" opacity=".18"/></g>`
    + (showLabels ? callout(x + 40, y + 52, x + 70, y + 96, 'RNA polymerase II', { op }) : '')
    + (showLabels && sc.step === 1 ? `<g opacity="${f(op)}">${line(x - 10, y - 80, x + 40, y - 80, COLORS.ink, 2)}<path d="M${f(x + 40)},${f(y - 85)} l9,5 l-9,5 z" fill="${COLORS.ink}"/>`
      + text(x + 56, y - 80, "reads template 3'→5'", { size: 11, weight: 700, anchor: 'start' }) + '</g>' : '');
}

const FREE_NTPS = [['A', 70, 120], ['G', 130, 92], ['C', -40, 128], ['U', 170, 140]];

function ntps(g, sc, t) {
  if (sc.step !== 1 || sc.rnaLen >= g.preMRNA.length) return '';
  const k = sc.rnaLen;
  const frac = sc.polPos - k;
  const target = txRnaPos(k, k + 1, sc.polPos, sc.bubble);
  const sx = bpX(k) + 46;
  const sy = 520;
  const x = lerp(sx, target.x, Math.min(1, frac * 1.6));
  const y = lerp(sy, target.y, Math.min(1, frac * 1.6));
  const b = g.preMRNA[k];
  const phos = [1, 2, 3].map(n => `<circle cx="${f(x + 6 + n * 7)}" cy="${f(y - 8)}" r="3.2" fill="#e6c34a" stroke="#8a6d10" stroke-width=".8"/>`).join('');
  const incoming = `${baseTile(x, y, b)}${frac < 0.62 ? phos : `<circle cx="${f(x + 13)}" cy="${f(y - 8)}" r="3.2" fill="#e6c34a" stroke="#8a6d10" stroke-width=".8"/>`}`
    + text(x + 18, y + 14, `${b}TP`, { size: 11, weight: 800, anchor: 'start' });
  const ppi = frac > 0.62 ? text(x + 26 + (frac - 0.62) * 120, y - 12 + (frac - 0.62) * 90, 'PPi', { size: 11, weight: 800, fill: '#8a6d10', op: 1 - (frac - 0.62) / 0.38 }) : '';
  const px = polX(sc.polPos);
  const free = FREE_NTPS.map(([nb, dx, dy], i) => {
    const bx = px + dx + Math.sin(t * 1.3 + i) * 6;
    const by = DNA.templateY + dy + Math.cos(t * 1.1 + i * 2) * 5;
    return `<g opacity=".75">${baseTile(bx, by, nb)}${text(bx + 9, by + 12, `${nb}TP`, { size: 9, weight: 700, anchor: 'start' })}</g>`;
  }).join('');
  return free + incoming + ppi;
}

export function drawDNA(g, sc, t, showLabels) {
  return backbones(g, sc) + promoter() + geneTiles(g, sc) + regions(g) + strandLabels(g) + tssArrow()
    + tfiid(sc) + polymerase(g, sc, showLabels) + ntps(g, sc, t);
}
