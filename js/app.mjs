/* The page: player, steps, camera and panels. All biology comes from model.mjs via timeline.mjs. */
import { GENE } from './gene.mjs';
import { buildGene, validateGene } from './model.mjs';
import { STEPS } from './steps.mjs';
import { sceneAt } from './timeline.mjs';
import { drawScene, cameraTarget, viewBoxFor } from './scene.mjs';
import { drawWindow } from './draw/window.mjs';
import { trackerHTML } from './draw/tracker.mjs';

const WHY = {
  transcribe: 'RNA polymerase II has to be placed at the promoter first.',
  process: 'There is no pre-mRNA yet: transcribe first.',
  export: 'Only processed mRNA (capped, spliced, tailed) leaves the nucleus.',
  start: 'The mRNA has to reach the cytoplasm first.',
  elongate: 'Elongation needs an 80S ribosome with Met-tRNAi on the AUG.',
  terminate: 'The ribosome has not reached the stop codon yet.',
  fold: 'The chain is still on the ribosome.',
};

const $ = id => document.getElementById(id);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function boot() {
  const errors = validateGene(GENE);
  if (errors.length) {
    $('fig').outerHTML = `<p class="error">The teaching gene breaks a rule: ${errors.join('; ')}</p>`;
    return;
  }
  const g = buildGene(GENE);
  const q = new URLSearchParams(location.search);
  const state = {
    step: clampStep(Number(q.get('step') || 1) - 1), p: Number(q.get('p') || 0), mode: 'idle', runAll: true,
    loop: q.get('autoplay') === '1', whole: false, labels: true, reached: 0, t: 0, cam: null, notesOpen: false,
  };
  state.reached = state.step;
  const ui = buildUI(state);
  const ctx = { g, state, ui, last: {} };
  wire(ctx);
  sync(ctx);

  const autoplay = q.get('autoplay');
  if (q.has('p') || autoplay === '0') render(ctx, true);
  else play(ctx, { from: state.step });

  let prev = performance.now();
  const tick = now => {
    const dt = Math.min(0.1, (now - prev) / 1000);
    prev = now;
    advance(ctx, dt);
    render(ctx, false, dt);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const clampStep = i => Math.max(0, Math.min(STEPS.length - 1, Number.isFinite(i) ? i : 0));

function buildUI(state) {
  const steps = $('steps');
  steps.innerHTML = STEPS.map((s, i) => `<button type="button" data-i="${i}"><b>${i + 1}</b> ${s.title}</button>`).join('');
  return {
    steps, stepButtons: [...steps.querySelectorAll('button')], fig: $('fig'), win: $('window'), tracker: $('tracker'),
    badge: $('badge'), where: $('where'), active: $('activeName'), progress: $('progress'), note: $('note'),
    done: $('done'), toast: $('toast'), play: $('play'), pause: $('pause'), stop: $('stop'), loop: $('loop'),
    whole: $('whole'), labels: $('labels'), more: $('more'), state,
  };
}

function wire(ctx) {
  const { ui, state } = ctx;
  ui.steps.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) pressStep(ctx, Number(b.dataset.i));
  });
  ui.play.addEventListener('click', () => (state.mode === 'paused' ? resume(ctx) : play(ctx, { from: atEnd(state) ? 0 : state.step, keep: !atEnd(state) })));
  ui.pause.addEventListener('click', () => { if (state.mode === 'running') state.mode = 'paused'; sync(ctx); });
  ui.stop.addEventListener('click', () => { state.mode = 'idle'; state.step = 0; state.p = 0; state.reached = 0; sync(ctx); render(ctx, true); });
  ui.loop.addEventListener('change', () => { state.loop = ui.loop.checked; });
  ui.whole.addEventListener('click', () => { state.whole = !state.whole; ui.whole.setAttribute('aria-pressed', state.whole); });
  ui.labels.addEventListener('click', () => { state.labels = !state.labels; ui.labels.setAttribute('aria-pressed', state.labels); render(ctx, true); });
  ui.more.addEventListener('click', () => { state.notesOpen = !state.notesOpen; ui.note.classList.toggle('open', state.notesOpen); ui.more.textContent = state.notesOpen ? 'Less' : 'More'; });
  ui.fig.addEventListener('pointerdown', () => {
    if (state.mode === 'running') return;
    const next = state.p >= 1 ? state.step + 1 : state.step;
    if (next < STEPS.length) pressStep(ctx, next);
  });
  document.addEventListener('keydown', e => {
    if (e.code !== 'Space' || e.target.closest('button,input')) return;
    e.preventDefault();
    ui.play.disabled ? ui.pause.click() : ui.play.click();
  });
}

const atEnd = s => s.step === STEPS.length - 1 && s.p >= 1;

function pressStep(ctx, i) {
  const { state } = ctx;
  const allowed = i <= state.reached + 1; // the next step may start any time; skipping ahead is explained
  if (!allowed) {
    toast(ctx, `Next is "${STEPS[Math.min(state.reached + 1, i)].title}". ${WHY[STEPS[i].id] || ''}`);
    return;
  }
  state.step = i;
  state.p = 0;
  state.runAll = false;
  state.mode = 'running';
  state.reached = Math.max(state.reached, i);
  sync(ctx);
}

function play(ctx, { from, keep = false }) {
  const { state } = ctx;
  if (!keep || state.p >= 1) state.p = 0;
  state.step = from;
  state.reached = Math.max(state.reached, from);
  state.runAll = true;
  state.mode = 'running';
  sync(ctx);
}

function resume(ctx) {
  ctx.state.mode = 'running';
  sync(ctx);
}

function advance(ctx, dt) {
  const { state } = ctx;
  state.t += dt;
  if (state.mode !== 'running') return;
  state.p += dt / STEPS[state.step].dur;
  if (state.p < 1) return;
  state.p = 1;
  toast(ctx, STEPS[state.step].done);
  if (state.runAll && state.step < STEPS.length - 1) {
    state.step += 1;
    state.p = 0;
    state.reached = Math.max(state.reached, state.step);
  } else if (state.runAll && state.loop) {
    state.step = 0;
    state.p = 0;
  } else {
    state.mode = 'idle';
  }
  sync(ctx);
}

function sync(ctx) {
  const { ui, state } = ctx;
  const running = state.mode === 'running';
  ui.play.disabled = running;
  ui.play.textContent = running ? 'Playing' : state.mode === 'paused' ? 'Resume' : atEnd(state) ? 'Replay' : 'Play';
  ui.pause.disabled = !running;
  ui.stop.disabled = state.mode === 'idle';
  ui.stepButtons.forEach((b, i) => {
    b.classList.toggle('on', i === state.step);
    b.classList.toggle('done', i < state.step || (i === state.step && state.p >= 1));
    if (i === state.step) centreStep(ui.steps, b);
  });
}

function centreStep(strip, b) {
  if (strip.scrollWidth <= strip.clientWidth) return;
  const left = b.offsetLeft - strip.clientWidth / 2 + b.clientWidth / 2;
  strip.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' });
}

let toastTimer = 0;
function toast(ctx, msg) {
  const el = ctx.ui.toast;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function render(ctx, force, dt = 1) {
  const { g, state, ui, last } = ctx;
  const sc = sceneAt(g, state.step, state.p);
  ui.fig.innerHTML = drawScene(g, sc, reduceMotion ? 0 : state.t, state.labels);
  const target = cameraTarget(g, sc, state.whole);
  const k = force || !state.cam ? 1 : Math.min(1, dt * 3.2);
  state.cam = state.cam ? { cx: state.cam.cx + (target.cx - state.cam.cx) * k, cy: state.cam.cy + (target.cy - state.cam.cy) * k, w: state.cam.w + (target.w - state.cam.w) * k } : target;
  const box = ui.fig.getBoundingClientRect();
  const aspect = box.width / Math.max(1, box.height);
  ui.fig.setAttribute('viewBox', viewBoxFor({ ...state.cam, w: phone() ? state.cam.w * 0.62 : state.cam.w }, aspect).map(v => v.toFixed(1)).join(' '));
  setIf(last, 'win', drawWindow(g, sc), v => { ui.win.innerHTML = v; });
  setIf(last, 'tracker', trackerHTML(g, sc), v => { ui.tracker.innerHTML = v; });
  const st = STEPS[state.step];
  setIf(last, 'card', `${state.step}|${state.p >= 1}`, () => {
    ui.badge.textContent = state.step + 1;
    ui.where.textContent = st.where;
    ui.active.textContent = st.active;
    ui.note.textContent = st.note;
    ui.done.textContent = state.p >= 1 ? `Done: ${st.done}` : '';
  });
  ui.progress.textContent = `Step ${state.step + 1} of ${STEPS.length} · ${Math.round(state.p * 100)}%`;
}

const phone = () => matchMedia('(max-width: 560px)').matches;
function setIf(last, key, value, apply) {
  if (last[key] === value) return;
  last[key] = value;
  apply(value);
}

boot();
