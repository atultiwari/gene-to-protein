/* Small SVG string helpers shared by every drawing module. */

export const COLORS = Object.freeze({
  A: '#f2b134', T: '#ef6f6c', U: '#f08a4b', G: '#4bb38a', C: '#7d8ee0',
  ink: '#1f2a37', soft: '#5b6675', paper: '#fbfaf7',
  dna: '#2f7f9e', rna: '#c2410c', pol: '#6d83d9', ribo: '#e3907f', riboDark: '#b8604f',
  trna: '#2a9d8f', cap: '#8e3b8e', tfiid: '#9b7bd4', factor: '#d9a441', aa: '#5f6fd1', rf: '#c0567c',
  nucleus: '#eef3fb', membrane: '#90a7c9', cyto: '#fff8f0',
});

const AA_COLORS = Object.freeze({
  M: '#3f7fd9', E: '#d84b4b', L: '#7d9c3a', K: '#4c58c9', A: '#8a8f99', W: '#8a5cc2', F: '#c47b2a', G: '#3a9a8f',
});
export const aaColor = a => AA_COLORS[a] || '#7a7f8a';

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const f = n => Math.round(n * 10) / 10;

export function text(x, y, s, { size = 11, weight = 600, fill = COLORS.ink, anchor = 'middle', cls = '', op = 1 } = {}) {
  return `<text x="${f(x)}" y="${f(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="central"${cls ? ` class="${cls}"` : ''}${op < 1 ? ` opacity="${f(op)}"` : ''}>${esc(s)}</text>`;
}

/** A base tile: coloured block with its letter. `up` = the block points up (its pair is above). */
export function baseTile(x, y, b, { up = false, w = 10, h = 15, op = 1, dim = false, hl = false } = {}) {
  const B = b.toUpperCase();
  const fill = COLORS[B] || '#bbb';
  const notch = up ? `M${f(x - w / 2)},${f(y + h / 2)} L${f(x - w / 2)},${f(y - h / 2 + 3)} L${f(x)},${f(y - h / 2)} L${f(x + w / 2)},${f(y - h / 2 + 3)} L${f(x + w / 2)},${f(y + h / 2)} Z`
    : `M${f(x - w / 2)},${f(y - h / 2)} L${f(x - w / 2)},${f(y + h / 2 - 3)} L${f(x)},${f(y + h / 2)} L${f(x + w / 2)},${f(y + h / 2 - 3)} L${f(x + w / 2)},${f(y - h / 2)} Z`;
  const o = op * (dim ? 0.45 : 1);
  return `<g opacity="${f(o)}"><path d="${notch}" fill="${fill}" stroke="${hl ? '#111' : 'rgba(0,0,0,.35)'}" stroke-width="${hl ? 1.6 : 0.7}"/>`
    + `${text(x, y + (up ? 1 : -1), b, { size: 8.5, weight: 800 })}</g>`;
}

export const line = (x1, y1, x2, y2, stroke, w = 2, extra = '') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;

export const poly = (pts, stroke, w = 2, extra = '') => `<polyline points="${pts.map(p => `${f(p.x ?? p[0])},${f(p.y ?? p[1])}`).join(' ')}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

/** Amino-acid bead with a three-letter name. */
export function bead(x, y, one, three, { r = 11, op = 1 } = {}) {
  return `<g opacity="${f(op)}"><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${aaColor(one)}" stroke="rgba(0,0,0,.45)" stroke-width="1"/>`
    + `<circle cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.4)}" r="${f(r * 0.28)}" fill="rgba(255,255,255,.35)"/>`
    + `${text(x, y + 0.5, three, { size: 7.5, weight: 800, fill: '#fff' })}</g>`;
}

/** Leader label: a short line from a part to its name. */
export function callout(x, y, tx, ty, s, { anchor = 'start', op = 1, size = 12 } = {}) {
  if (op <= 0.01) return '';
  return `<g opacity="${f(op)}" class="callout">${line(x, y, tx, ty, COLORS.soft, 1)}`
    + `<circle cx="${f(x)}" cy="${f(y)}" r="2" fill="${COLORS.soft}"/>`
    + `${text(tx + (anchor === 'start' ? 4 : anchor === 'end' ? -4 : 0), ty, s, { size, weight: 700, anchor })}</g>`;
}

export const lerp = (a, b, t) => a + (b - a) * t;
