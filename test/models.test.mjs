// Controlla che ogni modello si possa davvero piegare con un solo foglio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { models } from '../js/models.js';
import { langs } from '../js/lang.js';
import { run, split, sharedEdges, area, overlap } from '../js/fold.js';

const close = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-5;

test('sono dieci, con id unici', () => {
  assert.equal(models.length, 10);
  assert.equal(new Set(models.map((m) => m.id)).size, 10);
});

for (const m of models) {
  test(langs.it.models[m.id].name, () => {
    run(m).steps.forEach((step, i) => step.forEach(({ fold, before, after }) => {
      if (fold.open) return; // è una vista, non una piega
      const at = `passo ${i + 1}`;
      const total = after.reduce((s, x) => s + area(x.sheet), 0);
      assert.ok(Math.abs(total - area(m.sheet)) < 1e-5, `${at}: manca della carta`);
      after.forEach((a, x) => after.slice(x + 1).forEach((b) => sharedEdges(a, b).forEach(([s, e]) =>
        assert.ok(close(...s) && close(...e), `${at}: il foglio si strappa`))));
      if (fold.flip) return;
      const { flat } = split(before, fold);
      assert.ok(flat.some((x) => x.moving), `${at}: non si muove nulla`);
      if (fold.crease) return;
      flat.forEach((a, x) => a.moving && flat.forEach((b, y) => {
        if (b.moving || (fold.behind ? y > x : y < x)) return;
        assert.ok(overlap(a.poly, b.poly) < 1e-5, `${at}: il lembo è bloccato da un altro strato`);
      }));
    }));
  });
}

// Una piega fatta uguale a destra e a sinistra deve lasciare un foglio simmetrico:
// altrimenti la seconda ha preso dentro anche un pezzo della prima.
test('le pieghe doppie sono simmetriche', () => {
  const key = (sheet, s) => sheet.map(([x, y]) => [x * s, y].map((v) => (Math.round(v * 1e4) / 1e4 + 0).toFixed(4)).join()).sort().join(' ');
  const wrong = [];
  for (const m of models) run(m).steps.forEach((step, i) => {
    const [a, b] = step.map((x) => x.fold);
    if (!b || Math.abs(a.from[0] + b.from[0]) > 1e-9 || Math.abs(a.from[1] - b.from[1]) > 1e-9) return;
    const sheets = step.at(-1).after.map((f) => f.sheet), set = new Set(sheets.map((x) => key(x, 1)));
    if (!sheets.every((x) => set.has(key(x, -1)))) wrong.push(`${m.id}, passo ${i + 1}`);
  });
  assert.deepEqual(wrong, []);
});

for (const [code, t] of Object.entries(langs)) {
  test(`testi completi: ${t.label}`, () => {
    assert.deepEqual(Object.keys(t), Object.keys(langs.it));
    assert.equal(Object.keys(t.models).length, models.length);
    for (const m of models) {
      const w = t.models[m.id];
      assert.ok(w?.name && w.done, `${code}: ${m.id}`);
      assert.equal(w.steps.length, m.steps.length, `${code}: ${m.id}`);
      assert.ok(w.steps.every(Boolean), `${code}: ${m.id}`);
    }
  });
}
