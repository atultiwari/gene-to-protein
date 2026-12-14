/* Translation: 40S and 60S subunits, tRNAs (amino acid on the 3' CCA end only), factors, the growing chain. */
import { D, TL, RIB, ntX, codonX, anticodonY, pathSampler } from '../layout.mjs';
import { COLORS, baseTile, text, line, bead, callout, f, lerp } from './svg.mjs';

const BEAD_GAP = 25;

/** Ribosome centre x (P site), its vertical offsets and opacity. */
export function ribosomePose(g, sc) {
  if (sc.step < 4 || sc.step > 6) return null;
  const capX = ntX(0) + 30;
  const px = sc.scan < 1 && sc.step === 4 ? lerp(capX, codonX(g, 0), sc.scan) : ntX(g.startIndex + 3 * sc.pCodon + 1);
  return { px, ssuDy: sc.separate * 70 + (1 - sc.ssu) * 90, lsuDy: (1 - sc.lsu) * -150 - sc.separate * 110,
    ssuOp: sc.ssu * (1 - sc.separate), lsuOp: sc.lsu * (1 - sc.separate) };
}

export function drawSSU(g, sc) {
  const r = ribosomePose(g, sc);
  if (!r || r.ssuOp <= 0) return '';
  const x = r.px;
  const y0 = RIB.ssuTop + r.ssuDy;
  return `<g opacity="${f(r.ssuOp)}"><path d="M${f(x - RIB.halfW)},${f(y0 + 6)} q0,-8 10,-8 h${f(2 * RIB.halfW - 20)} q10,0 10,8 v18 q0,22 -40,22 h${f(-(2 * RIB.halfW - 80))} q-40,0 -40,-22 z" fill="${COLORS.ribo}" stroke="${COLORS.riboDark}" stroke-width="2"/>`
    + text(x + RIB.halfW - 12, y0 + 24, '40S', { size: 12, weight: 800, fill: '#7a3326', anchor: 'end' }) + '</g>';
}

export function drawLSU(g, sc) {
  const r = ribosomePose(g, sc);
  if (!r || r.lsuOp <= 0) return '';
  const x = r.px;
  const t = RIB.lsuTop + r.lsuDy;
  const b = RIB.lsuBottom + r.lsuDy;
  const w = RIB.halfW + 10;
  const sites = sc.lsu >= 1 && sc.separate === 0 ? ['E', 'P', 'A'].map((s, i) => text(x + (i - 1) * 3 * D, RIB.ssuBottom + 14, `${s} site`, { size: 10, weight: 800, fill: '#7a3326' })).join('') : '';
  return `<g opacity="${f(r.lsuOp)}"><path d="M${f(x - w)},${f(b)} v-70 q0,-${f(b - t - 70)} ${w},-${f(b - t - 70)} q${w},0 ${w},${f(b - t - 70)} v70 z" fill="${COLORS.ribo}" fill-opacity=".42" stroke="${COLORS.riboDark}" stroke-width="2"/>`
    + `<rect x="${f(x - 7)}" y="${f(t - 2)}" width="14" height="22" rx="5" fill="${COLORS.cyto}" stroke="${COLORS.riboDark}" stroke-width="1.5"/>`
    + text(x - w + 12, t + 70, '60S', { size: 12, weight: 800, fill: '#7a3326', anchor: 'start' }) + '</g>' + sites;
}

/** tRNA with anticodon written 3'->5' left to right, sitting on its codon; amino acid hangs from the 3' end. */
function trna(x, dy, anticodon35, { op = 1, color = COLORS.trna, aa = null } = {}) {
  if (op <= 0.01) return '';
  const y = anticodonY + dy;
  const ac = [...anticodon35].map((b, i) => baseTile(x + (i - 1) * D, y, b, { op: 1 })).join('');
  const body = `M${f(x - 5)},${f(y - 9)} v-14 c-22,-2 -24,-26 -4,-24 c-20,-6 -14,-28 4,-18 v-22`;
  const body3 = `M${f(x + 5)},${f(y - 9)} v-14 c22,-2 24,-26 4,-24 c20,-6 14,-28 -4,-18 v-30`;
  const acc = `<circle cx="${f(x + 5)}" cy="${f(y - 112)}" r="2.6" fill="${color}"/>`;
  const aaBead = aa ? bead(x + 5, y - 124, aa.one, aa.three) : '';
  return `<g opacity="${f(op)}"><path d="${body}" fill="none" stroke="${color}" stroke-width="3.4" stroke-linecap="round"/>`
    + `<path d="${body3}" fill="none" stroke="${color}" stroke-width="3.4" stroke-linecap="round"/>${acc}${aaBead}${ac}</g>`;
}

const ac35 = codon => [...codon].map(b => ({ A: 'U', U: 'A', G: 'C', C: 'G' }[b])).join('');
const aaOf = (g, c) => ({ one: g.protein[c], three: g.proteinNames[c] });
/** Top of a tRNA's amino acid, where the chain is held. */
const topOf = (x, dy = 0) => ({ x: x + 5, y: anticodonY + dy - 124 });

function factorBlob(x, y, label, color, op) {
  if (op <= 0.01) return '';
  return `<g opacity="${f(op)}"><ellipse cx="${f(x)}" cy="${f(y)}" rx="27" ry="14" fill="${color}" stroke="rgba(0,0,0,.35)"/>`
    + text(x, y, label, { size: 8.5, weight: 800, fill: '#fff' }) + '</g>';
}

/** Which tRNAs are on the mRNA now, and where the chain is anchored. */
function scene(g, sc) {
  const out = { trnas: [], anchor: null, extra: '' };
  if (sc.step === 4) {
    const r = ribosomePose(g, sc);
    const dy = (1 - sc.ssu) * 90 - (sc.scan < 1 ? 12 * (1 - sc.scan * sc.scan) : 0);
    out.trnas.push({ x: r.px, dy, codon: 'AUG', op: sc.ssu, aa: null });
    out.anchor = topOf(r.px, dy);
    out.extra = factorBlob(r.px + 32, anticodonY + dy - 70, 'eIF2·GTP', '#5c8fbf', sc.ssu * (1 - sc.lsu));
    return out;
  }
  if (sc.step === 5) {
    const ai = sc.cycle;
    const pX = codonX(g, ai - 1);
    const aX = codonX(g, ai);
    const leave = sc.eOut;
    out.trnas.push({ x: pX - leave * 40, dy: -leave * 140, codon: g.codons[ai - 1], op: 1 - leave });
    const ax = aX + (1 - sc.aIn) * 80;
    const ady = -(1 - sc.aIn) * 170;
    const holding = sc.chainOn === 'A';
    out.trnas.push({ x: ax, dy: ady, codon: g.codons[ai], op: Math.min(1, sc.aIn * 1.5), aa: holding ? null : aaOf(g, ai) });
    out.extra = factorBlob(ax + 30, anticodonY + ady - 60, 'eEF1A·GTP', '#3f8f6a', Math.min(1, sc.aIn * 1.5) * (1 - sc.transfer))
      + factorBlob(ribosomePose(g, sc).px + 60, RIB.lsuTop + 20, 'eEF2·GTP', '#7d6bb5', sc.eOut > 0 && sc.eOut < 1 ? 1 : 0);
    const aTop = topOf(aX);
    if (holding) out.anchor = aTop;
    else {
      const target = chainPath(aTop, ribosomePose(g, sc).px).at(BEAD_GAP);
      out.anchor = { x: lerp(topOf(pX).x, target.x, sc.transfer * 2), y: lerp(topOf(pX).y, target.y, sc.transfer * 2) };
    }
    return out;
  }
  if (sc.step === 6) {
    const last = g.codons.length - 1;
    const pX = codonX(g, last);
    out.trnas.push({ x: pX, dy: -sc.separate * 150, codon: g.codons[last], op: 1 - sc.separate });
    out.anchor = topOf(pX);
    const sX = codonX(g, last + 1);
    const rdy = -(1 - sc.rf) * 170 - sc.separate * 120;
    const rop = sc.rf * (1 - sc.separate);
    out.extra = rop > 0.01 ? `<g opacity="${f(rop)}"><path d="M${f(sX - 13)},${f(anticodonY + rdy - 6)} v-60 q0,-14 13,-14 q13,0 13,14 v60 z" fill="${COLORS.rf}" stroke="#7d2c4b" stroke-width="1.5"/>`
      + text(sX, anticodonY + rdy - 40, 'eRF1', { size: 9, weight: 800, fill: '#fff' }) + '</g>' : '';
    return out;
  }
  return out;
}

function chainPath(anchor, px) {
  return pathSampler([[anchor.x, anchor.y], [px, RIB.lsuTop - 6], [px - 12, 230], [px - 70, 192], [px - 170, 176], [px - 600, 176]]);
}

/** Bead positions, newest (C-terminal) first. */
export function chainBeads(g, sc) {
  const n = sc.chainLen;
  if (!n || sc.step < 4) return [];
  if (sc.step === 7) {
    return Array.from({ length: n }, (_, k) => {
      const i = n - 1 - k;
      const rel = releasedPos(g, k);
      const dest = { x: 1120 + i * 27, y: 200 + (i % 2) * 9 };
      return { ...rel, x: lerp(rel.x, dest.x, Math.min(1, sc.fold * 1.6)), y: lerp(rel.y, dest.y, Math.min(1, sc.fold * 1.6)), i };
    });
  }
  const s = scene(g, sc);
  const pose = ribosomePose(g, sc);
  const path = chainPath(s.anchor, pose.px);
  return Array.from({ length: n }, (_, k) => {
    const p = path.at(k * BEAD_GAP);
    const lift = sc.step === 6 ? sc.release : 0;
    return { x: p.x + lift * 30, y: p.y - lift * 60, i: n - 1 - k };
  });
}

function releasedPos(g, k) {
  const last = g.codons.length - 1;
  const px = codonX(g, last);
  const p = chainPath(topOf(px), px).at(k * BEAD_GAP);
  return { x: p.x + 30, y: p.y - 60 };
}

export function drawTRNAs(g, sc, showLabels) {
  const s = scene(g, sc);
  const parts = s.trnas.map(t => trna(t.x, t.dy, ac35(t.codon), { op: t.op, aa: t.aa })).join('');
  let labels = '';
  if (showLabels && sc.step === 5 && sc.cycle === 1 && sc.aIn > 0.6) {
    const aX = codonX(g, 1);
    labels += callout(aX + 18, anticodonY - 118, aX + 70, anticodonY - 150, "aminoacyl-tRNA: amino acid on the 3' end", { op: 1 - sc.transfer });
  }
  if (showLabels && sc.step === 5 && sc.transfer > 0 && sc.transfer < 1) {
    labels += text(codonX(g, sc.cycle) - 10, RIB.lsuTop + 46, 'peptide bond', { size: 10, weight: 800, fill: '#7a3326' });
  }
  if (showLabels && sc.step === 4 && sc.scan > 0 && sc.scan < 1) labels += text(ribosomePose(g, sc).px, RIB.ssuBottom + 30, "scanning 5'→3' for AUG", { size: 11, weight: 800, fill: COLORS.soft });
  if (showLabels && sc.step === 6 && sc.rf > 0.5 && sc.release < 1) labels += callout(codonX(g, g.codons.length) + 14, anticodonY - 60, codonX(g, g.codons.length) + 60, anticodonY - 110, 'release factor reads the stop codon', {});
  return parts + s.extra + labels;
}

export function drawChain(g, sc, showLabels) {
  const beads = chainBeads(g, sc);
  if (!beads.length) return '';
  const links = beads.slice(1).map((b, k) => line(beads[k].x, beads[k].y, b.x, b.y, '#4a5568', 2.5)).join('');
  const body = [...beads].reverse().map(b => bead(b.x, b.y, g.protein[b.i], g.proteinNames[b.i])).join('');
  const oldest = beads[beads.length - 1];
  const newest = beads[0];
  const nLabel = sc.chainLen > 1 || sc.step >= 5 ? text(oldest.x - 16, oldest.y - 12, 'H₃N⁺ (N)', { size: 10, weight: 800, anchor: 'end' }) : '';
  const freed = sc.step === 7 || (sc.step === 6 && sc.release > 0.5);
  const cLabel = freed ? text(newest.x + 16, newest.y - 12, '(C) COO⁻', { size: 10, weight: 800, anchor: 'start' }) : '';
  const chainTitle = showLabels && sc.step === 7 ? text(1120 + 3.5 * 27, 150, 'Our peptide: 8 amino acids, too short to fold stably', { size: 11, weight: 700, fill: COLORS.soft, op: Math.min(1, sc.fold * 2) }) : '';
  return links + body + nLabel + cLabel + chainTitle;
}
