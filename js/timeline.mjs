/* Pure scene state for a moment of the run: sceneAt(step, p) with p in [0, 1].
   The drawing code only reads this; tests/timeline.test.mjs checks that everything moves forward only. */
import { STEPS } from './steps.mjs';

const clamp01 = v => Math.min(1, Math.max(0, v));
/** progress of p within [a, b] */
export const span = (p, a, b) => clamp01((p - a) / (b - a));
export const ease = t => t * t * (3 - 2 * t);

/** Where each step leaves things, so a later step can start from the finished earlier ones. */
function base(g) {
  return {
    tfiid: 0, pol: 0, polPos: 0, bubble: 0, rnaLen: 0, capped: false, polGone: 0,
    lay: 0, splice: 0, cleave: 0, tail: 0, exportT: 0,
    ssu: 0, scan: 0, lsu: 0, pCodon: 0, aIn: 0, transfer: 0, eOut: 0, chainLen: 0, chainOn: 'P',
    rf: 0, release: 0, separate: 0, fold: 0,
    phase: 'nucleus', rnaTotal: g.preMRNA.length, codonCount: g.codons.length,
  };
}

const STAGES = {
  initiate(s, p) {
    return { ...s, tfiid: ease(span(p, 0, 0.35)), pol: ease(span(p, 0.3, 0.75)), bubble: ease(span(p, 0.7, 1)) };
  },
  transcribe(s, p) {
    const pos = p * s.rnaTotal;
    return { ...s, tfiid: 1, pol: 1, bubble: 1, polPos: pos, rnaLen: Math.floor(pos), capped: pos >= 9 };
  },
  process(s, p) {
    return {
      ...STAGES.transcribe(s, 1), polGone: ease(span(p, 0, 0.15)), lay: ease(span(p, 0, 0.18)),
      splice: span(p, 0.18, 0.58), cleave: ease(span(p, 0.58, 0.7)), tail: span(p, 0.7, 1),
    };
  },
  export(s, p) {
    return { ...STAGES.process(s, 1), exportT: ease(p), phase: 'export' };
  },
  start(s, p) {
    return {
      ...STAGES.export(s, 1), phase: 'cytoplasm',
      ssu: ease(span(p, 0, 0.2)), scan: ease(span(p, 0.2, 0.68)), lsu: ease(span(p, 0.7, 1)), chainLen: 1,
    };
  },
  elongate(s, p) {
    const n = s.codonCount - 1; // cycles after Met
    const t = p * n;
    const cycle = Math.min(n - 1, Math.floor(t));
    const q = p >= 1 ? 1 : t - cycle;
    const moved = span(q, 0.62, 0.95);
    return {
      ...STAGES.start(s, 1),
      pCodon: cycle + ease(moved),
      aIn: ease(span(q, 0, 0.38)),
      transfer: ease(span(q, 0.4, 0.6)),
      eOut: span(q, 0.62, 1),
      chainLen: cycle + 1 + (q >= 0.5 ? 1 : 0),
      chainOn: q >= 0.5 ? 'A' : 'P',
      cycle: cycle + 1,
    };
  },
  terminate(s, p) {
    const last = STAGES.elongate(s, 1);
    return {
      ...last, aIn: 0, transfer: 0, eOut: 1, chainOn: 'P', cycle: 0,
      rf: ease(span(p, 0, 0.3)), release: ease(span(p, 0.3, 0.6)), separate: ease(span(p, 0.6, 1)),
    };
  },
  fold(s, p) {
    return { ...STAGES.terminate(s, 1), fold: ease(p) };
  },
};

export function sceneAt(g, stepIndex, p) {
  const step = STEPS[stepIndex];
  if (!step) throw new Error(`No step ${stepIndex}`);
  return { ...STAGES[step.id](base(g), clamp01(p)), step: stepIndex, p: clamp01(p) };
}

/** The ribosome's P-site codon as a continuous number, 0 = AUG. Before step 5 it is undefined. */
export const ribosomeCodon = sc => sc.pCodon;
