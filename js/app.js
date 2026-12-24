import { models } from './models.js';
import { langs } from './lang.js';
import { run } from './fold.js';
import { el, drawFaces, drawHint, drawFold, drawGuide, drawMarks, frame, figure } from './draw.js';

const $ = (id) => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const plans = new Map(models.map((m) => [m.id, run(m)]));

// La lingua scelta resta solo su questo dispositivo; altrimenti vale quella del browser.
const saved = (() => { try { return localStorage.getItem('kami-lang'); } catch { return null; } })();
let lang = [saved, ...navigator.languages.map((l) => l.slice(0, 2))].find((l) => l && Object.hasOwn(langs, l)) ?? 'en';
let t = langs[lang];

for (const m of models) {
  const li = document.createElement('li'), a = document.createElement('a'), name = document.createElement('span');
  a.href = `#${m.id}`;
  name.dataset.model = m.id;
  a.append(figure(m, plans.get(m.id).final), name);
  li.append(a);
  $('models').append(li);
}

const svg = el('svg', { role: 'img' });
const paper = el('g'), guides = el('g');
svg.append(paper, guides);
$('stage').append(svg);

for (const [code, { label }] of Object.entries(langs)) {
  const b = document.createElement('button');
  b.type = 'button';
  b.lang = code;
  b.textContent = code.toUpperCase();
  b.setAttribute('aria-label', label);
  b.addEventListener('click', () => {
    try { localStorage.setItem('kami-lang', code); } catch { /* memoria non disponibile */ }
    translate(code);
  });
  $('langs').append(b);
}

function translate(code) {
  lang = code;
  t = langs[code];
  document.documentElement.lang = code;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t[e.dataset.t];
  for (const e of document.querySelectorAll('[data-label]')) e.setAttribute('aria-label', t[e.dataset.label]);
  for (const e of document.querySelectorAll('[data-model]')) e.textContent = t.models[e.dataset.model].name;
  for (const b of $('langs').children) b.setAttribute('aria-pressed', b.lang === code);
}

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
  const n = plan.steps.length, done = step === n, words = t.models[model.id];
  const fold = done ? null : model.steps[step].folds[0];
  $('count').textContent = done ? t.finished : t.count(step + 1, n);
  $('text').textContent = done ? words.done : (step === 0 ? `${t[model.paper ?? 'square']} ` : '') + words.steps[step];
  $('next').textContent = done ? t.restart : fold.flip ? t.flip : fold.open ? t.open : fold.crease ? t.crease : t.fold;
  $('prev').disabled = step === 0;
  svg.setAttribute('aria-label', `${words.name}, ${$('count').textContent}`);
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
  if (back ? step === 0 : step === n) { if (!back) restart(); return; }
  job++;
  rest(); // se un'animazione era in corso, la conclude
  const i = back ? step - 1 : step;
  step += back ? -1 : 1;
  label();
  if (await animate(i, back, 700)) rest();
}

// Riparte dal foglio aperto.
function restart() {
  job++;
  step = 0;
  rest();
}

function route() {
  job++;
  model = models.find((m) => m.id === location.hash.slice(1));
  $('gallery').hidden = !!model;
  $('model').hidden = !model;
  document.title = model ? `${t.models[model.id].name} · Kami` : 'Kami';
  if (!model) {
    if (last) document.querySelector(`a[href="#${last}"]`)?.focus();
    last = null;
    return;
  }
  last = model.id;
  plan = plans.get(model.id);
  $('name').textContent = t.models[model.id].name;
  scrollTo(0, 0);
  $('name').focus({ preventScroll: true });
  restart();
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
translate(lang);
route();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
