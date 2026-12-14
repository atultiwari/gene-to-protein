/* The RNA through its whole life: made on the template, laid out and processed, exported, read by the ribosome.
   rnaItems() is pure (positions only); drawRNA() turns them into SVG. */
import { D, LAY, TL, ntX, txRnaPos, exportPath, exportStart } from '../layout.mjs';
import { span, ease } from '../timeline.mjs';
import { COLORS, baseTile, poly, text, callout, f, lerp } from './svg.mjs';

const BRANCH = 9; // branch-point A inside the intron (CUAAC)

function lariatPos(j, introLen, a) {
  const r = ((BRANCH + 1) * D) / (2 * Math.PI);
  const cx = LAY.x + (a + BRANCH / 2) * D;
  const cy = LAY.y - 62;
  if (j <= BRANCH) {
    const th = Math.PI / 2 + (2 * Math.PI * j) / (BRANCH + 1);
    return { x: cx + r * Math.cos(th), y: cy + r * Math.sin(th) };
  }
  const bp = { x: cx + r * Math.cos(Math.PI / 2 + (2 * Math.PI * BRANCH) / (BRANCH + 1)), y: cy + r * Math.sin(Math.PI / 2 + (2 * Math.PI * BRANCH) / (BRANCH + 1)) };
  return { x: bp.x + (j - BRANCH) * D * 0.75, y: bp.y + (j - BRANCH) * D * 0.55 };
}

function processItems(g, sc) {
  const [a, b] = g.intronRange;
  const len = b - a;
  const s2 = ease(span(sc.splice, 0.3, 0.6));
  const s3 = ease(span(sc.splice, 0.6, 0.85));
  const s4 = span(sc.splice, 0.85, 1);
  const items = [...g.preMRNA].map((base, i) => {
    const tx = txRnaPos(i, g.preMRNA.length, g.preMRNA.length, 1);
    let x = lerp(tx.x, LAY.x + i * D, sc.lay);
    let y = lerp(tx.y, LAY.y, sc.lay);
    let op = 1;
    const kind = g.preKinds[i];
    if (kind === 'intron') {
      const l = lariatPos(i - a, len, a);
      x = lerp(x, l.x, s2);
      y = lerp(y, l.y, s2) - s4 * 70;
      op = 1 - s4;
    } else if (i >= b) {
      x -= len * D * s3;
    }
    if (i >= g.cleaveAt) {
      y += sc.cleave * 46;
      op *= 1 - sc.cleave;
    }
    return { x, y, b: base, kind, op, up: true };
  });
  const tailN = Math.round(sc.tail * (g.mature.length - g.matureNoTail.length));
  const tail = Array.from({ length: tailN }, (_, n) => ({
    x: LAY.x + (g.matureNoTail.length + n) * D, y: LAY.y, b: 'A', kind: 'polyA', op: 1, up: true,
  }));
  const capPos = { x: lerp(txRnaPos(-1, g.preMRNA.length, g.preMRNA.length, 1).x, LAY.x - D, sc.lay), y: lerp(txRnaPos(-1, g.preMRNA.length, g.preMRNA.length, 1).y, LAY.y, sc.lay) };
  return { items: [...items, ...tail], cap: capPos, lariat: s2 > 0 && s4 < 1 ? { op: 1 - s4, x: LAY.x + (a + BRANCH / 2) * D, y: LAY.y - 62 - s4 * 70 } : null };
}

export function rnaItems(g, sc) {
  if (sc.step === 0 || sc.rnaLen === 0) return { items: [], cap: null };
  if (sc.step === 1) {
    const items = Array.from({ length: sc.rnaLen }, (_, i) => {
      const p = txRnaPos(i, sc.rnaLen, sc.polPos, sc.bubble);
      return { ...p, b: g.preMRNA[i], kind: g.preKinds[i], op: 1, up: !p.paired };
    });
    return { items, cap: sc.capped ? txRnaPos(-1, sc.rnaLen, sc.polPos, sc.bubble) : null };
  }
  if (sc.step === 2) return processItems(g, sc);
  const kinds = g.matureKinds;
  if (sc.step === 3) {
    const path = exportPath(g.mature.length);
    const head = lerp(exportStart(g.mature.length), path.total, sc.exportT);
    const items = [...g.mature].map((b, j) => ({ ...path.at(head - j * D), b, kind: kinds[j], op: 1, up: true }));
    return { items, cap: path.at(head + D) };
  }
  const items = [...g.mature].map((b, j) => ({ x: ntX(j), y: TL.tileY, b, kind: kinds[j], op: 1, up: true }));
  return { items, cap: { x: ntX(-1), y: TL.tileY } };
}

function backbone(items) {
  const runs = [];
  items.forEach((it, i) => {
    const pt = { x: it.x, y: it.y + (it.up ? 9 : -9), c: it.kind === 'intron' ? '#a7adb6' : COLORS.rna, op: it.op };
    const prev = items[i - 1];
    if (prev && Math.hypot(it.x - prev.x, it.y - prev.y) < D * 2.2 && runs.length && runs[runs.length - 1].c === pt.c) runs[runs.length - 1].pts.push(pt);
    else runs.push({ c: pt.c, pts: prev && Math.hypot(it.x - prev.x, it.y - prev.y) < D * 2.2 ? [{ x: prev.x, y: prev.y + (prev.up ? 9 : -9) }, pt] : [pt], op: it.op });
  });
  return runs.map(r => poly(r.pts, r.c, 3.2, `opacity="${f(Math.max(0.05, r.op))}"`)).join('');
}

function capGlyph(cap) {
  if (!cap) return '';
  return `<circle cx="${f(cap.x)}" cy="${f(cap.y)}" r="9" fill="${COLORS.cap}" stroke="#5a1f5a" stroke-width="1"/>`
    + text(cap.x, cap.y + 0.5, 'm⁷G', { size: 7, weight: 800, fill: '#fff' });
}

export function drawRNA(g, sc, showLabels) {
  const { items, cap, lariat } = rnaItems(g, sc);
  if (!items.length) return '';
  const visible = items.filter(it => it.op > 0.02);
  const tiles = visible.map(it => baseTile(it.x, it.y, it.b, { up: it.up, op: it.op })).join('');
  let labels = '';
  if (showLabels) {
    const last = visible[visible.length - 1];
    if (sc.step === 1 && sc.rnaLen > 14) labels += callout(items[4].x, items[4].y - 10, items[4].x - 10, items[4].y - 44, "pre-mRNA (5' end)", { anchor: 'start' });
    if (sc.step === 1 && cap) labels += callout(cap.x - 6, cap.y - 6, cap.x - 30, cap.y - 34, "5' cap", { anchor: 'end' });
    if (sc.step === 1 && last) labels += text(last.x + 14, last.y - 2, "3'", { size: 12, weight: 800, fill: COLORS.rna });
    if (sc.step === 2 && lariat) labels += callout(lariat.x, lariat.y - 20, lariat.x + 20, lariat.y - 52, 'intron lariat (branch-point A), degraded', { op: lariat.op });
    if (sc.step === 2 && sc.splice > 0 && sc.splice < 0.6) labels += `<ellipse cx="${f(LAY.x + (g.intronRange[0] + 8) * D)}" cy="${LAY.y - 30}" rx="${f(12 * D)}" ry="58" fill="#f2c14e" fill-opacity="${f(0.22 * Math.min(1, sc.splice * 4))}" stroke="#c99a1c" stroke-dasharray="4 3"/>`
      + text(LAY.x + (g.intronRange[0] + 8) * D, LAY.y - 98, 'spliceosome', { size: 12, weight: 800, fill: '#9a7412' });
    if (sc.step === 2 && sc.cleave > 0 && sc.cleave < 1) labels += text(LAY.x + g.cleaveAt * D, LAY.y + 40, 'cut downstream of AAUAAA', { size: 11, weight: 700, fill: COLORS.soft });
    if (sc.step === 2 && sc.tail > 0) labels += callout(LAY.x + (g.matureNoTail.length + 3) * D, LAY.y + 10, LAY.x + (g.matureNoTail.length + 5) * D, LAY.y + 44, 'poly-A tail (shortened)', { anchor: 'start' });
    if (sc.step >= 2 && sc.step <= 3 && sc.splice >= 1) labels += text(cap.x - 14, cap.y, "5'", { size: 12, weight: 800, fill: COLORS.rna, anchor: 'end' });
    if (sc.step >= 4) labels += text(ntX(-1) - 14, TL.tileY, "5'", { size: 12, weight: 800, fill: COLORS.rna, anchor: 'end' })
      + text(ntX(g.mature.length) + 4, TL.tileY, "3'", { size: 12, weight: 800, fill: COLORS.rna, anchor: 'start' })
      + text(ntX(g.mature.length - 6), TL.tileY + 26, 'poly-A tail', { size: 11, weight: 700, fill: COLORS.soft });
  }
  return backbone(items) + tiles + capGlyph(cap) + labels;
}
