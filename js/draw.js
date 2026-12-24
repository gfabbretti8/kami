// Disegna una pila di facce in SVG. La piega è una rotazione attorno al suo asse.
import { split, tuckAt, side, axis, bounds } from './fold.js';

const NS = 'http://www.w3.org/2000/svg';
export const el = (tag, attrs = {}) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
};
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const shade = (c, k) => `rgb(${c.map((v) => Math.round(v * k)).join()})`;
const pt = ([x, y]) => `${x.toFixed(4)},${(-y).toFixed(4)}`;
const WHITE = [255, 255, 255];

function face(poly, colored, paper, light = 1) {
  const c = colored ? paper : WHITE;
  return el('polygon', {
    class: 'face', points: poly.map(pt).join(' '),
    fill: shade(c, light), stroke: colored ? shade(c, 0.72 * light) : shade([196, 180, 146], light),
  });
}

export function drawFaces(g, faces, color) {
  const paper = rgb(color);
  g.replaceChildren(...faces.map((f) => face(f.poly, f.color, paper)));
}

// Il foglio fermo, con in evidenza il solo strato da muovere.
export function drawHint(g, faces, fold, color) {
  const paper = rgb(color);
  g.replaceChildren(...split(faces, fold).flat.map((f) => face(f.poly, f.color, paper, f.moving ? 0.86 : 1)));
}

// Un fotogramma della piega: t va da 0 (fermo) a 1 (piegato).
export function drawFold(g, before, fold, color, t, after) {
  const paper = rgb(color);
  if (fold.open) {
    const c = Math.abs(Math.cos(Math.PI * t)), light = 0.82 + 0.18 * c;
    g.replaceChildren(...(t < 0.5 ? before : after).map((f) => face(f.poly.map(([x, y]) => [x * c, y]), f.color, paper, light)));
    return;
  }
  if (fold.flip) {
    const c = Math.cos(Math.PI * t), order = c >= 0 ? before : [...before].reverse();
    const light = 0.82 + 0.18 * Math.abs(c);
    g.replaceChildren(...order.map((f) => face(f.poly.map(([x, y]) => [x * c, y]), c >= 0 ? f.color : !f.color, paper, light)));
    return;
  }
  const { ax, flat } = split(before, fold);
  const a = Math.PI * t, c = Math.cos(a), lift = Math.sin(a) * (fold.behind ? -1 : 1);
  const over = c < 0, light = 0.8 + 0.2 * Math.abs(c);
  const stay = flat.filter((f) => !f.moving).map((f) => face(f.poly, f.color, paper));
  let moving = flat.filter((f) => f.moving);
  if (over) moving = moving.reverse();
  const moved = moving.map((f) => face(f.poly.map((q) => {
    const d = side(ax, q), z = 1 + 0.22 * d * lift; // un po' di prospettiva
    const base = [q[0] - d * ax.n[0], q[1] - d * ax.n[1]];
    return [base[0] + ax.n[0] * d * c * z, base[1] + ax.n[1] * d * c * z];
  }), over ? !f.color : f.color, paper, light));
  // Oltre la metà del giro, un lembo da infilare passa sotto gli strati in cima.
  const at = fold.behind ? 0 : fold.tuck && over ? tuckAt(flat.filter((f) => !f.moving), moving) : stay.length;
  g.replaceChildren(...stay.slice(0, at), ...moved, ...stay.slice(at));
  // In trasparenza, il contorno del lembo che si infila.
  if (fold.tuck && over) g.append(...moved.map((m) => el('polygon', { class: 'guide ghost', points: m.getAttribute('points') })));
}

// Linea tratteggiata e freccia.
export function drawGuide(g, before, fold, unit) {
  if (fold.open) return;
  if (fold.flip) {
    const [x0, y0, x1] = bounds(before), m = (x0 + x1) / 2, w = (x1 - x0) * 0.22, y = -y0 + 13 * unit;
    arrow(g, [m - w, y], [m, y + 16 * unit], [m + w, y], unit);
    return;
  }
  const { flat } = split(before, fold), ax = axis(fold), u = [-ax.n[1], ax.n[0]];
  let lo = Infinity, hi = -Infinity;
  for (const f of flat) if (f.moving) for (const q of f.poly) {
    if (Math.abs(side(ax, q)) > 1e-6) continue;
    const s = (q[0] - ax.p[0]) * u[0] + (q[1] - ax.p[1]) * u[1];
    lo = Math.min(lo, s); hi = Math.max(hi, s);
  }
  const at = (s) => [ax.p[0] + u[0] * s, -(ax.p[1] + u[1] * s)];
  if (hi > lo) {
    const [a, b] = [at(lo), at(hi)];
    g.append(el('line', { class: `guide ${fold.behind ? 'behind' : 'fold'}`, x1: a[0], y1: a[1], x2: b[0], y2: b[1] }));
  }
  const a = [fold.from[0], -fold.from[1]], b = [fold.to[0], -fold.to[1]];
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const bow = (a[0] + b[0] < -1e-6 ? -1 : 1) * 0.28; // simmetrica a destra e a sinistra
  arrow(g, a, [(a[0] + b[0]) / 2 - dy * bow, (a[1] + b[1]) / 2 + dx * bow], b, unit, fold.crease, fold.tuck);
}

function arrow(g, a, c, b, unit, twoWay, tuck) {
  const tip = (p, from) => {
    const d = Math.hypot(p[0] - from[0], p[1] - from[1]), u = [(p[0] - from[0]) / d, (p[1] - from[1]) / d];
    const l = 11 * unit, w = 5 * unit, k = [p[0] - u[0] * l, p[1] - u[1] * l];
    g.append(el('polygon', { class: 'head', points: `${p} ${k[0] - u[1] * w},${k[1] + u[0] * w} ${k[0] + u[1] * w},${k[1] - u[0] * w}` }));
    return [p[0] - u[0] * l * 0.8, p[1] - u[1] * l * 0.8];
  };
  const end = tip(b, c), start = twoWay ? tip(a, c) : a;
  if (!tuck) return g.append(el('path', { class: 'guide', d: `M${start} Q${c} ${end}` }));
  // Oltre la piega la freccia passa dentro il modello: tratteggiata.
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], c1 = mid(start, c), c2 = mid(c, end), m = mid(c1, c2);
  g.append(el('path', { class: 'guide', d: `M${start} Q${c1} ${m}` }), el('path', { class: 'guide ghost', d: `M${m} Q${c2} ${end}` }));
}

export function drawMarks(g, marks = []) {
  for (const m of marks) g.append(el('circle', { cx: m.x, cy: -m.y, r: m.r, fill: m.light ? '#fff' : '#2a2118' }));
}

// Riquadro quadrato attorno alla figura: [centro x, centro y, lato].
export function frame(faces, pad = 1.25) {
  const [x0, y0, x1, y1] = bounds(faces);
  return [(x0 + x1) / 2, -(y0 + y1) / 2, Math.max(x1 - x0, y1 - y0) * pad];
}

export function figure(model, faces) {
  const pts = faces.flatMap((f) => f.poly), r = ((model.turn ?? 0) * Math.PI) / 180;
  const spun = [{ poly: pts.map(([x, y]) => [x * Math.cos(r) + y * Math.sin(r), y * Math.cos(r) - x * Math.sin(r)]) }];
  const [cx, cy] = frame(spun), [x0, y0, x1, y1] = bounds(spun);
  // Stesso ingombro visivo per figure larghe e alte.
  const s = Math.max(x1 - x0, y1 - y0, Math.sqrt((x1 - x0) * (y1 - y0)) * 1.12) * 1.02;
  const svg = el('svg', { viewBox: `${cx - s / 2} ${cy - s / 2} ${s} ${s}`, 'aria-hidden': 'true' });
  const g = el('g', { transform: `rotate(${model.turn ?? 0})` }), paper = el('g');
  drawFaces(paper, faces, model.color);
  g.append(paper);
  drawMarks(g, model.marks);
  svg.append(g);
  return svg;
}
