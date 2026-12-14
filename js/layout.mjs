/* World geometry (SVG units). Pure: positions only, no drawing. tests/layout.test.mjs checks the pairings line up. */

export const WORLD = Object.freeze({ w: 1800, h: 600 });
export const D = 11; // one nucleotide
export const NUC = Object.freeze({ cx: 490, cy: 300, rx: 480, ry: 280 });
export const PORE = Object.freeze({ x: 895, y: 150 });

/* Transcription (nucleus) */
export const DNA = Object.freeze({ tata: 52, tss: 160, codingY: 356, templateY: 404, lift: 30, drop: 34 });
export const HYBRID = 8; // RNA bases shown paired with the template inside the bubble
export const bpX = i => DNA.tss + i * D + D / 2;
export const polX = pos => bpX(Math.max(0, pos - 0.5));

/** How far open the DNA is at x (0 closed, 1 open) for a polymerase at pos. */
export function bubbleAt(x, pos, open) {
  if (!open) return 0;
  const a = bpX(pos - HYBRID - 1.5);
  const b = bpX(pos + 1.5);
  const ramp = 2 * D;
  const t = Math.min((x - a + ramp) / ramp, (b + ramp - x) / ramp, 1);
  return Math.max(0, t) * open;
}

/* Processing line and translation line */
export const LAY = Object.freeze({ x: 100, y: 200 });
export const TL = Object.freeze({ x0: 1055, backboneY: 452, tileY: 441 });
export const ntX = j => TL.x0 + j * D + D / 2;

/** Polyline helper: point at arclength s (clamped), with total length. */
export function pathSampler(points) {
  const segs = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const len = Math.hypot(x1 - x0, y1 - y0);
    segs.push({ x0, y0, x1, y1, len, at: total });
    total += len;
  }
  const at = s => {
    const c = Math.min(total, Math.max(0, s));
    const seg = segs.find(g => c <= g.at + g.len) || segs[segs.length - 1];
    const t = seg.len ? (c - seg.at) / seg.len : 0;
    return { x: seg.x0 + (seg.x1 - seg.x0) * t, y: seg.y0 + (seg.y1 - seg.y0) * t };
  };
  return { at, total };
}

/** RNA nucleotide i while being transcribed (newest = rnaLen-1 sits on the template at the polymerase). */
export function txRnaPos(i, rnaLen, pos, open) {
  const k = rnaLen - 1;
  const lowered = DNA.templateY + DNA.drop * open;
  const pairY = lowered - 27; // RNA tile sits just above the template tile it pairs with
  const firstHybrid = Math.max(0, k - HYBRID + 1);
  if (i >= firstHybrid) return { x: bpX(i), y: pairY, paired: true };
  const hx = bpX(firstHybrid);
  const exit = pathSampler([[hx, pairY], [hx - 26, pairY - 40], [hx - 48, 300], [hx - 80, 262], [hx - 900, 250]]);
  return { ...exit.at((firstHybrid - i) * D), paired: false };
}

/** Export path: from the processing line, round through the pore, to the translation line (5' end leads). */
export function exportPath(matureLen) {
  return pathSampler([
    [LAY.x + (matureLen + 2) * D, LAY.y], [LAY.x, LAY.y], [78, 182], [78, 140], [102, 118],
    [850, 118], [PORE.x, PORE.y], [945, 176], [1010, 170], [1730, 170], [1770, 200],
    [1772, 400], [1740, TL.tileY], [ntX(0), TL.tileY],
  ]);
}
export const exportStart = matureLen => (matureLen + 2) * D;

/* Ribosome */
export const RIB = Object.freeze({ lsuTop: 282, lsuBottom: 437, ssuTop: 453, ssuBottom: 492, halfW: 74, aaY: 300 });
export const codonX = (g, c) => ntX(g.startIndex + 3 * c + 1);
/** anticodon tiles sit straight above the codon tiles */
export const anticodonY = TL.tileY - 17;

/* Folding area */
export const FOLD = Object.freeze({ x: 1330, y: 120, w: 330, h: 240 });
