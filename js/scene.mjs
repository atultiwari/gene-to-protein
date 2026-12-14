/* Puts the drawing layers together in painter's order, and says where the camera should look. */
import { WORLD, polX, exportPath, exportStart } from './layout.mjs';
import { drawCell } from './draw/cell.mjs';
import { drawDNA } from './draw/dna.mjs';
import { drawRNA } from './draw/rna.mjs';
import { drawSSU, drawLSU, drawTRNAs, drawChain, ribosomePose } from './draw/ribosome.mjs';
import { drawFold } from './draw/fold.mjs';
import { lerp } from './draw/svg.mjs';

export function drawScene(g, sc, t, labels) {
  return drawCell(labels) + drawDNA(g, sc, t, labels) + drawSSU(g, sc) + drawRNA(g, sc, labels)
    + drawLSU(g, sc) + drawTRNAs(g, sc, labels) + drawChain(g, sc, labels) + drawFold(sc, labels);
}

/** Camera target: centre and width in world units. */
export function cameraTarget(g, sc, whole) {
  if (whole) return { cx: WORLD.w / 2, cy: WORLD.h / 2, w: WORLD.w };
  switch (sc.step) {
    case 0:
    case 1: return { cx: polX(sc.polPos) - 40, cy: 330, w: 660 };
    case 2: return { cx: 500, cy: 250, w: 980 };
    case 3: {
      const path = exportPath(g.mature.length);
      const head = path.at(lerp(exportStart(g.mature.length), path.total, sc.exportT));
      return { cx: head.x - 120, cy: 280, w: 1100 };
    }
    case 4:
    case 5:
    case 6: return { cx: ribosomePose(g, sc).px - 60, cy: 352, w: 680 };
    default: return { cx: 1390, cy: 240, w: 720 };
  }
}

/** A viewBox of the right shape for the element, kept inside the world. */
export function viewBoxFor(cam, aspect) {
  const w = Math.min(cam.w, WORLD.w);
  const h = Math.min(w / aspect, WORLD.h);
  const ww = Math.max(w, h * aspect > WORLD.w ? WORLD.w : w);
  const x = Math.min(Math.max(cam.cx - ww / 2, 0), Math.max(0, WORLD.w - ww));
  const y = Math.min(Math.max(cam.cy - h / 2, 0), Math.max(0, WORLD.h - h));
  return [x, y, ww, h];
}
