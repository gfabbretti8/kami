// I dieci modelli, dal più facile al più impegnativo. I testi sono in lang.js.
// Coordinate: y verso l'alto. Si parte con il lato bianco verso di te.
// from → to: il punto che si muove e dove arriva. behind: piega dietro.
// top: solo i primi N strati sotto il punto che si muove. tuck: infila il lembo sotto quelli in cima.
// open: apre le ali, con la striscia centrale larga `open`, a partire dalla forma del passo `like`.
// crease: piega e riapri. flip: gira il foglio.

const R = Math.SQRT2 - 1;
const diamond = [[0, 1], [-1, 0], [0, -1], [1, 0]];
const a4 = [[-Math.SQRT1_2, 1], [-Math.SQRT1_2, -1], [Math.SQRT1_2, -1], [Math.SQRT1_2, 1]];
const f = (from, to, more) => ({ from, to, ...more });
// La stessa piega a destra e a sinistra.
const both = (from, to, more = {}) => [1, -1].map((s) => ({
  from: [from[0] * s, from[1]], to: [to[0] * s, to[1]], ...more,
  ...(more.pick && { pick: [more.pick[0] * s, more.pick[1]] }),
}));
// Dove arriva l'angolo (1, 0) girando attorno al centro del bordo: la piega parte esattamente da lì.
const around = (deg) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const flip = { flip: true };
const dot = (x, y, r = 0.035) => ({ x, y, r });

export const models = [
  {
    id: 'tulipano', color: '#e0457b', sheet: diamond,
    steps: [
      { folds: [f([0, -1], [0, 1])] },
      { folds: both([1, 0], around(62)) },
    ],
  },
  {
    id: 'cane', color: '#a8693d', sheet: diamond,
    steps: [
      { folds: [f([0, 1], [0, -1])] },
      { folds: both([1, 0], [0.62, -0.72]) },
      { folds: [f([0, -1], [0, -0.56], { behind: true })] },
    ],
    marks: [dot(-0.2, -0.32), dot(0.2, -0.32), dot(0, -0.55, 0.06)],
  },
  {
    id: 'gatto', color: '#ef8a22', sheet: diamond,
    steps: [
      { folds: [f([0, -1], [0, 1])] },
      { folds: [f([0, 1], [0, 0.24])] },
      { folds: both([1, 0], around(63)) },
      { folds: [flip] },
    ],
    marks: [dot(-0.21, 0.4), dot(0.21, 0.4), dot(0, 0.27, 0.028)],
  },
  {
    id: 'gelato', color: '#d9a05b', sheet: diamond,
    steps: [
      { folds: [f([1, 0], [-1, 0], { crease: true })] },
      { folds: both([1, 0], [0, R]) },
      { folds: [f([0, 1], [0, 0.56], { behind: true })] },
    ],
  },
  {
    id: 'pinguino', color: '#2f4a7d', sheet: diamond,
    steps: [
      { folds: both([1, 0], [0.24, -0.2]) },
      { folds: [f([0, 1], [0, 0.2])] },
      { folds: [f([0, -1], [0, -0.4], { behind: true })] },
    ],
    marks: [{ ...dot(-0.11, 0.49, 0.03), light: true }, { ...dot(0.11, 0.49, 0.03), light: true }],
  },
  {
    id: 'balena', color: '#2f86d1', sheet: diamond,
    steps: [
      { folds: [f([0, -1], [0, 1], { crease: true })] },
      { folds: [f([0, 1], [R, 0]), f([0, -1], [R, 0])] },
      { folds: [f([1, 0], [2 * R - 1, 0])] },
      { folds: [f([R, R - 1], [R, 1 - R])] },
      { folds: [f([-1, 0], [-0.7, 0.42])] },
    ],
    marks: [dot(0.2, 0.2)],
  },
  {
    id: 'bicchiere', color: '#1f9e8f', sheet: diamond,
    steps: [
      { folds: [f([0, -1], [0, 1])] },
      { folds: [f([-1, 0], [R, 1 - R])] },
      { folds: [f([1, 0], [-R, 1 - R])] },
      { folds: [f([0, 1], [0, 1 - 2 * R], { top: 1, tuck: true })] },
      { folds: [f([0, 1], [0, 1 - 2 * R], { behind: true })] },
    ],
  },
  {
    id: 'cuore', color: '#d92f3a', sheet: diamond,
    steps: [
      { folds: [f([0, 1], [0, 0])] },
      { folds: [f([0, -1], [0, 0.5])] },
      { folds: both([0.75, -0.25], [0, 0.5]) },
      { folds: [...both([0.25, 0.75], [0.23, 0.57], { behind: true, top: 9 }), ...both([0.625, 0.375], [0.48, 0.33], { behind: true })] },
    ],
  },
  {
    id: 'aereo', color: '#6b57c8', sheet: a4, paper: 'a4', turn: 38,
    steps: [
      { folds: [f([Math.SQRT1_2, 0], [-Math.SQRT1_2, 0], { crease: true })] },
      { folds: both([Math.SQRT1_2, 1], [0, 1 - Math.SQRT1_2]) },
      { folds: both([Math.SQRT1_2, 1 - Math.SQRT1_2], [0, 0]) },
      { folds: [f([Math.SQRT1_2, -1], [-Math.SQRT1_2, -1])] },
      { folds: [f([-Math.SQRT1_2, -1], [Math.SQRT1_2 - 0.24, -1], { top: 1, pick: [-0.68, -0.8] })] },
      { folds: [f([-Math.SQRT1_2, -1], [Math.SQRT1_2 - 0.24, -1], { behind: true })] },
      { folds: [{ open: 0.12, like: 2 }] },
    ],
  },
  {
    id: 'elmo', color: '#3c8c4e', sheet: diamond,
    steps: [
      { folds: [f([0, 1], [0, -1])] },
      { folds: both([1, 0], [0, -1]) },
      { folds: both([0, -1], [0, 0], { top: 1, pick: [0.05, -0.9] }) },
      { folds: both([0, 0], [0.42, -0.26], { top: 1, pick: [0.03, -0.06] }) },
      { folds: [f([0, -1], [0, -0.2], { top: 1 })] },
      { folds: [f([0, -0.6], [0, -0.4], { top: 1, pick: [0, -0.55] })] },
      { folds: [f([0, -1], [0, 0], { tuck: true })] },
    ],
  },
];
