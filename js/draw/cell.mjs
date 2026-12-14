/* Background: cytoplasm, the nucleus with its double membrane and a nuclear pore. */
import { WORLD, NUC, PORE } from '../layout.mjs';
import { COLORS, text, f } from './svg.mjs';

const pores = [-0.95, -0.2, 0.62, 1.2, 1.9, 2.6, 3.5, 4.3, 5.0];

export function drawCell(showLabels) {
  const { cx, cy, rx, ry } = NUC;
  const poreAngle = Math.atan2((PORE.y - cy) / ry, (PORE.x - cx) / rx);
  const membranes = [0, 7].map(d => `<ellipse cx="${cx}" cy="${cy}" rx="${rx + d}" ry="${ry + d}" fill="none" stroke="${COLORS.membrane}" stroke-width="2.2"/>`).join('');
  const poreMark = a => {
    const x = cx + (rx + 3.5) * Math.cos(a);
    const y = cy + (ry + 3.5) * Math.sin(a);
    const deg = (Math.atan2(Math.sin(a) / ry, Math.cos(a) / rx) * 180) / Math.PI;
    return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(deg)})"><rect x="-6" y="-11" width="12" height="22" rx="3" fill="${COLORS.cyto}"/>`
      + `<rect x="-5" y="-11" width="10" height="5" rx="2" fill="${COLORS.membrane}"/><rect x="-5" y="6" width="10" height="5" rx="2" fill="${COLORS.membrane}"/></g>`;
  };
  const marks = [...pores, poreAngle].map(poreMark).join('');
  return `<rect x="0" y="0" width="${WORLD.w}" height="${WORLD.h}" fill="${COLORS.cyto}"/>`
    + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${COLORS.nucleus}"/>${membranes}${marks}`
    + (showLabels ? text(cx - 330, 70, 'NUCLEUS', { size: 18, weight: 800, fill: '#8aa0c2', anchor: 'start' })
      + text(1080, 60, 'CYTOPLASM', { size: 18, weight: 800, fill: '#d0a98a', anchor: 'start' })
      + text(PORE.x + 30, PORE.y - 26, 'nuclear pore', { size: 11, weight: 700, fill: COLORS.soft, anchor: 'start' }) : '');
}
