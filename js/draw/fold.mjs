/* Step 8: a schematic folded domain. Built as one path from N to C, so every strand arrow points N->C by construction,
   and the helix is right-handed (front-facing turns rise to the right). */
import { FOLD } from '../layout.mjs';
import { COLORS, text, f } from './svg.mjs';

const HELIX = { x: 1395, bottom: 330, top: 150, turns: 4, r: 16 };
const STRANDS = [
  { x: 1468, from: 150, to: 330 },
  { x: 1508, from: 330, to: 150 },
  { x: 1548, from: 150, to: 330 },
];

/** Segments in N->C order; exported for tests. */
export function foldSegments() {
  return [
    { kind: 'coil', pts: [[1340, 350], [1370, 345], [HELIX.x, HELIX.bottom]] },
    { kind: 'helix', ...HELIX },
    { kind: 'coil', pts: [[HELIX.x, HELIX.top], [HELIX.x + 8, 118], [1450, 112], [STRANDS[0].x, STRANDS[0].from - 6]] },
    { kind: 'strand', ...STRANDS[0] },
    { kind: 'coil', pts: [[STRANDS[0].x, 336], [1488, 356], [STRANDS[1].x, 336]] },
    { kind: 'strand', ...STRANDS[1] },
    { kind: 'coil', pts: [[STRANDS[1].x, 144], [1528, 124], [STRANDS[2].x, 144]] },
    { kind: 'strand', ...STRANDS[2] },
    { kind: 'coil', pts: [[STRANDS[2].x, 336], [1580, 358], [1620, 350]] },
  ];
}

function helixRibbon(h, op) {
  const steps = 160;
  const pts = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * h.turns * 2 * Math.PI + Math.PI;
    // right-handed: x = r cos t, depth = r sin t (into screen), height rises with t
    return { x: h.x + h.r * Math.cos(t), y: h.bottom - ((h.bottom - h.top) * i) / steps, front: Math.sin(t) < 0 };
  });
  const segs = pts.slice(1).map((p, i) => ({ a: pts[i], b: p, front: p.front }));
  const draw = s => `<line x1="${f(s.a.x)}" y1="${f(s.a.y)}" x2="${f(s.b.x)}" y2="${f(s.b.y)}" stroke="${s.front ? '#3fb3a3' : '#1a4f48'}" stroke-width="${s.front ? 10 : 6}" stroke-linecap="round"/>`;
  return `<g opacity="${f(op)}">${segs.filter(s => !s.front).map(draw).join('')}${segs.filter(s => s.front).map(draw).join('')}</g>`;
}

function strandArrow(s, color, op) {
  const dir = Math.sign(s.to - s.from);
  const head = s.to - dir * 18;
  return `<g opacity="${f(op)}"><path d="M${s.x - 7},${s.from} L${s.x - 7},${head} L${s.x - 14},${head} L${s.x},${s.to} L${s.x + 14},${head} L${s.x + 7},${head} L${s.x + 7},${s.from} Z" fill="${color}" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/></g>`;
}

export function drawFold(sc, showLabels) {
  if (sc.step !== 7) return '';
  const op = Math.min(1, Math.max(0, (sc.fold - 0.3) / 0.5));
  const segs = foldSegments();
  const colors = ['#8e6cc8', '#c45a8a', '#e08a3c'];
  let si = 0;
  const body = segs.map(s => {
    if (s.kind === 'coil') return `<polyline points="${s.pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#7a8599" stroke-width="3.5" stroke-linecap="round" opacity="${f(op)}"/>`;
    if (s.kind === 'helix') return helixRibbon(s, op);
    const c = colors[si++];
    return strandArrow(s, c, op);
  }).join('');
  const hsp = sc.fold > 0.05 && sc.fold < 0.75
    ? `<g opacity="${f(Math.sin(Math.PI * Math.min(1, sc.fold / 0.75)))}"><path d="M1160,178 q60,-40 120,0 q10,30 -20,44 h-80 q-30,-14 -20,-44 z" fill="#d9a441" fill-opacity=".55" stroke="#9a7412" stroke-width="1.5"/>`
      + text(1220, 244, 'Hsp70 chaperone', { size: 11, weight: 800, fill: '#7a5a0e' }) + '</g>'
    : '';
  const labels = showLabels ? text(HELIX.x, 372, 'α-helix', { size: 13, weight: 800, op })
    + text(1508, 380, 'antiparallel β-sheet', { size: 13, weight: 800, op })
    + text(1336, 364, 'N', { size: 14, weight: 900, op }) + text(1630, 350, 'C', { size: 14, weight: 900, op, anchor: 'start' })
    + text(FOLD.x + FOLD.w / 2 + 30, 96, 'Schematic of a longer protein (not to scale)', { size: 11, weight: 700, fill: COLORS.soft, op }) : '';
  return hsp + body + labels;
}
