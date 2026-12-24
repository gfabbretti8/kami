// Motore di piegatura piatta.
// Un foglio è una pila di facce (dal basso verso l'alto). Ogni faccia ricorda
// dove sta ora (poly) e dove stava sul foglio aperto (sheet).
// Ogni piega è un asse: quello che porta il punto `from` sul punto `to`.

const EPS = 1e-7;
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export function axis({ from, to }) {
  const d = Math.hypot(from[0] - to[0], from[1] - to[1]);
  return { p: lerp(from, to, 0.5), n: [(from[0] - to[0]) / d, (from[1] - to[1]) / d] };
}
// Distanza con segno: positiva dalla parte che si muove.
export const side = (ax, q) => (q[0] - ax.p[0]) * ax.n[0] + (q[1] - ax.p[1]) * ax.n[1];
export const reflect = (ax, q) => {
  const d = 2 * side(ax, q);
  return [q[0] - d * ax.n[0], q[1] - d * ax.n[1]];
};

export const area = (p) =>
  Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;

export const open = (sheet) => [{ poly: sheet, sheet, color: false }];

function half(face, ax, sign) {
  const poly = [], sheet = [], n = face.poly.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const a = side(ax, face.poly[i]) * sign, b = side(ax, face.poly[j]) * sign;
    if (a >= -EPS) { poly.push(face.poly[i]); sheet.push(face.sheet[i]); }
    if ((a > EPS && b < -EPS) || (a < -EPS && b > EPS)) {
      const t = a / (a - b);
      poly.push(lerp(face.poly[i], face.poly[j], t));
      sheet.push(lerp(face.sheet[i], face.sheet[j], t));
    }
  }
  return poly.length > 2 && area(poly) > 1e-6 ? { ...face, poly, sheet } : null;
}

// Tratti di bordo in comune sul foglio aperto, con la posizione attuale in a e in b.
export function sharedEdges(a, b) {
  const out = [];
  for (let i = 0; i < a.sheet.length; i++) {
    const i2 = (i + 1) % a.sheet.length, p = a.sheet[i], q = a.sheet[i2];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1e-6) continue;
    const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
    const loc = (r) => [(r[0] - p[0]) * u[0] + (r[1] - p[1]) * u[1], (r[0] - p[0]) * u[1] - (r[1] - p[1]) * u[0]];
    for (let j = 0; j < b.sheet.length; j++) {
      const j2 = (j + 1) % b.sheet.length;
      const [s, ds] = loc(b.sheet[j]), [e, de] = loc(b.sheet[j2]);
      if (Math.abs(ds) > 1e-6 || Math.abs(de) > 1e-6 || Math.abs(e - s) < 1e-6) continue;
      const lo = Math.max(0, Math.min(s, e)), hi = Math.min(L, Math.max(s, e));
      if (hi - lo < 1e-5) continue;
      const at = (x) => [lerp(a.poly[i], a.poly[i2], x / L), lerp(b.poly[j], b.poly[j2], (x - s) / (e - s))];
      out.push([at(lo), at(hi)]);
    }
  }
  return out;
}

// Area in comune tra due poligoni convessi.
export function overlap(a, b) {
  const s = Math.sign(b.reduce((t, p, i) => { const q = b[(i + 1) % b.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0));
  let poly = a;
  b.forEach((p, i) => {
    const q = b[(i + 1) % b.length];
    const d = (r) => s * ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    poly = poly.flatMap((u, k) => {
      const v = poly[(k + 1) % poly.length], du = d(u), dv = d(v), out = du >= 0 ? [u] : [];
      if (du * dv < 0) out.push(lerp(u, v, du / (du - dv)));
      return out;
    });
  });
  return poly.length > 2 ? area(poly) : 0;
}

export const inside = (poly, q) => {
  let pos = 0, neg = 0;
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    const c = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
    if (c > EPS) pos++; else if (c < -EPS) neg++;
  });
  return !(pos && neg);
};

// Divide la pila in facce ferme e facce che si muovono.
// Con `top`, si muove solo il lembo in cima sotto il punto `pick`, più ciò che gli è attaccato.
export function split(faces, fold) {
  const ax = axis(fold);
  const parts = faces.map((f) => ({ f, stay: half(f, ax, -1), move: half(f, ax, 1) }));
  let chosen = parts.filter((p) => p.move);
  if (fold.top) {
    const q = fold.pick ?? lerp(fold.from, fold.to, 0.04);
    const seeds = chosen.filter((p) => inside(p.move.poly, q)).slice(-fold.top);
    if (!seeds.length) throw new Error('nessun lembo sotto il punto scelto');
    const seen = new Set(seeds), queue = [...seeds];
    while (queue.length) {
      const a = queue.pop();
      for (const b of chosen) {
        if (seen.has(b)) continue;
        const joined = sharedEdges(a.move, b.move)
          .some(([s, e]) => Math.abs(side(ax, s[0])) > 1e-6 || Math.abs(side(ax, e[0])) > 1e-6);
        // Chi solleva uno strato solleva anche quelli appoggiati sopra.
        const above = fold.behind ? parts.indexOf(b) < parts.indexOf(a) : parts.indexOf(b) > parts.indexOf(a);
        if (joined || (above && overlap(a.move.poly, b.move.poly) > 1e-5)) { seen.add(b); queue.push(b); }
      }
    }
    chosen = chosen.filter((p) => seen.has(p));
  }
  const set = new Set(chosen);
  // `flat` è la pila tagliata lungo la piega ma non ancora piegata.
  const flat = [];
  for (const p of parts) {
    if (!set.has(p)) { flat.push({ ...p.f, moving: false }); continue; }
    if (p.stay) flat.push({ ...p.stay, moving: false });
    flat.push({ ...p.move, moving: true });
  }
  return { ax, flat };
}

// Un lembo infilato finisce subito sopra lo strato a cui è attaccato.
export const tuckAt = (stay, moved) => stay.findLastIndex((a) => moved.some((b) => sharedEdges(a, b).length)) + 1;

const clean = ({ poly, sheet, color }) => ({ poly, sheet, color });

export function apply(faces, fold) {
  if (fold.flip) {
    return faces.map((f) => ({ ...f, poly: f.poly.map(([x, y]) => [-x, y]), color: !f.color })).reverse();
  }
  const { ax, flat } = split(faces, fold);
  if (fold.crease) return flat.map(clean);
  const stay = flat.filter((f) => !f.moving).map(clean);
  const moved = flat.filter((f) => f.moving).reverse()
    .map((f) => ({ poly: f.poly.map((q) => reflect(ax, q)), sheet: f.sheet, color: !f.color }));
  if (fold.tuck) {
    const at = tuckAt(stay, moved);
    return [...stay.slice(0, at), ...moved, ...stay.slice(at)];
  }
  return fold.behind ? [...moved, ...stay] : [...stay, ...moved];
}

// Le ali viste dall'alto: le due metà senza la striscia centrale, accostate.
const wings = (faces, w) => faces.flatMap((f) => [1, -1].map((s) => {
  const h = half(f, { p: [s * w, 0], n: [s, 0] }, 1);
  return h && { ...h, poly: h.poly.map(([x, y]) => [x - s * w, y]) };
})).filter(Boolean);

// Tutti gli stati di un modello: states[passo][piega].
export function run(model) {
  let faces = open(model.sheet);
  const ends = [];
  const steps = model.steps.map((s, i) => s.folds.map((fold) => {
    const before = faces;
    faces = fold.open ? wings(ends[fold.like], fold.open) : apply(faces, fold);
    ends[i] = faces;
    return { fold, before, after: faces };
  }));
  return { steps, final: faces };
}

export function bounds(faces) {
  const xs = faces.flatMap((f) => f.poly.map((p) => p[0])), ys = faces.flatMap((f) => f.poly.map((p) => p[1]));
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
