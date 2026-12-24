import { models } from './models.js';
import { run } from './fold.js';
import { el, drawFaces, drawHint, drawFold, drawGuide, drawMarks, frame, figure } from './draw.js';

const $ = (id) => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const plans = new Map(models.map((m) => [m.id, run(m)]));

for (const m of models) {
  const li = document.createElement('li'), a = document.createElement('a'), name = document.createElement('span');
  a.href = `#${m.id}`;
  name.textContent = m.name;
  a.append(figure(m, plans.get(m.id).final), name);
  li.append(a);
  $('models').append(li);
}

const svg = el('svg', { role: 'img' });
const paper = el('g'), guides = el('g');
svg.append(paper, guides);
$('stage').append(svg);

let model, plan, step, view, job = 0, last;

const startOf = (i) => (i < plan.steps.length ? plan.steps[i][0].before : plan.final);
const setView = (v) => { view = v; svg.setAttribute('viewBox', `${v[0] - v[2] / 2} ${v[1] - v[2] / 2} ${v[2]} ${v[2]}`); };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

// Esegue `paint` da 0 a 1. Restituisce false se nel frattempo è partita un'altra animazione.
function play(id, ms, paint) {
  if (still.matches) { paint(1); return Promise.resolve(id === job); }
  return new Promise((done) => {
    let t0;
    const tick = (now) => {
      if (id !== job) return done(false);
      t0 ??= now;
      const t = Math.min(1, (now - t0) / ms);
      paint(ease(t));
      t < 1 ? requestAnimationFrame(tick) : done(true);
    };
    requestAnimationFrame(tick);
  });
}

// Mostra il foglio fermo all'inizio del passo.
function rest() {
  const n = plan.steps.length, done = step === n;
  drawFaces(paper, startOf(step), model.color);
  setView(frame(startOf(step)));
  guides.replaceChildren();
  if (done) drawMarks(guides, model.marks);
  else {
    const [{ fold }, more] = plan.steps[step];
    if (!more && (fold.top || fold.tuck)) drawHint(paper, startOf(step), fold, model.color);
    const box = svg.getBoundingClientRect(), unit = view[2] / Math.min(box.width, box.height);
    for (const { fold } of plan.steps[step]) drawGuide(guides, startOf(step), fold, unit);
  }
  label();
}

function label() {
  const n = plan.steps.length, done = step === n, s = model.steps[step];
  $('count').textContent = done ? 'Fatto' : `${step + 1} di ${n}`;
  $('text').textContent = done ? model.done : (step === 0 ? `Prendi ${model.paper ?? 'un foglio quadrato'}, lato bianco verso di te. ` : '') + s.text;
  $('next').textContent = done ? 'Ricomincia' : s.folds[0].flip ? 'Gira' : s.folds[0].open ? 'Apri' : s.folds[0].crease ? 'Piega e riapri' : 'Piega';
  $('prev').disabled = step === 0;
  svg.setAttribute('aria-label', done ? `${model.name} finito` : `${model.name}, passo ${step + 1} di ${n}`);
}

async function animate(i, back, ms) {
  const id = ++job, folds = plan.steps[i];
  guides.replaceChildren();
  const from = view, to = frame(startOf(back ? i : i + 1));
  const seq = back ? [...folds].reverse() : folds;
  for (const [k, { fold, before, after }] of seq.entries()) {
    const ok = await play(id, ms * (fold.tuck ? 2.6 : fold.crease ? 1.6 : 1), (t) => {
      const turn = fold.crease ? 1 - Math.abs(1 - 2 * t) : back ? 1 - t : t;
      drawFold(paper, before, fold, model.color, turn, after);
      setView(mix(from, to, (k + t) / seq.length));
    });
    if (!ok) return false;
  }
  return true;
}

async function go(back) {
  const n = plan.steps.length;
  if (back ? step === 0 : step === n) { if (!back) unfold(); return; }
  job++;
  rest(); // se un'animazione era in corso, la conclude
  const i = back ? step - 1 : step;
  step += back ? -1 : 1;
  label();
  if (await animate(i, back, 700)) rest();
}

// Il modello finito si riapre fino a tornare un foglio.
async function unfold() {
  const n = plan.steps.length;
  step = 0;
  label();
  if (!still.matches) {
    setView(frame(plan.final));
    const ms = 1100 / plan.steps.flat().length;
    for (let i = n - 1; i >= 0; i--) if (!(await animate(i, true, ms))) return;
  }
  rest();
}

function route() {
  job++;
  model = models.find((m) => m.id === location.hash.slice(1));
  $('gallery').hidden = !!model;
  $('model').hidden = !model;
  document.title = model ? `${model.name} · Kami` : 'Kami';
  // Lo sfondo prende una velatura del colore della carta.
  document.documentElement.style.setProperty('--ground', model ? `color-mix(in oklab, ${model.color} 16%, #f1f3f5)` : '');
  if (!model) {
    if (last) document.querySelector(`a[href="#${last}"]`)?.focus();
    last = null;
    return;
  }
  last = model.id;
  plan = plans.get(model.id);
  $('name').textContent = model.name;
  scrollTo(0, 0);
  $('name').focus({ preventScroll: true });
  unfold();
}

$('next').addEventListener('click', () => go(false));
$('prev').addEventListener('click', () => go(true));
addEventListener('keydown', (e) => {
  if (!model || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'ArrowRight') go(false);
  if (e.key === 'ArrowLeft') go(true);
  if (e.key === 'Escape') location.hash = '';
});
addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
