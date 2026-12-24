// I dieci modelli, dal più facile al più impegnativo.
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
const flip = { flip: true };
const dot = (x, y, r = 0.035) => ({ x, y, r });

export const models = [
  {
    id: 'tulipano', name: 'Tulipano', color: '#e0457b', sheet: diamond,
    steps: [
      { text: 'Porta l’angolo in basso su quello in alto.', folds: [f([0, -1], [0, 1])] },
      { text: 'Piega in su i due angoli laterali: sono i petali.', folds: both([1, 0], [0.5, 0.97]) },
    ],
    done: 'Infilaci sotto uno stelo di carta verde.',
  },
  {
    id: 'cane', name: 'Cane', color: '#a8693d', sheet: diamond,
    steps: [
      { text: 'Porta l’angolo in alto su quello in basso.', folds: [f([0, 1], [0, -1])] },
      { text: 'Piega in giù i due angoli laterali: sono le orecchie.', folds: both([1, 0], [0.62, -0.72]) },
      { text: 'Piega dietro la punta in basso.', folds: [f([0, -1], [0, -0.56], { behind: true })] },
    ],
    done: 'Disegna gli occhi e il naso.',
    marks: [dot(-0.2, -0.32), dot(0.2, -0.32), dot(0, -0.55, 0.06)],
  },
  {
    id: 'gatto', name: 'Gatto', color: '#ef8a22', sheet: diamond,
    steps: [
      { text: 'Porta l’angolo in basso su quello in alto.', folds: [f([0, -1], [0, 1])] },
      { text: 'Piega in giù la punta in alto.', folds: [f([0, 1], [0, 0.24])] },
      { text: 'Piega in su i due angoli laterali: sono le orecchie.', folds: both([1, 0], [0.46, 0.93]) },
      { text: 'Gira il foglio.', folds: [flip] },
    ],
    done: 'Disegna gli occhi, il naso e i baffi.',
    marks: [dot(-0.21, 0.4), dot(0.21, 0.4), dot(0, 0.27, 0.028)],
  },
  {
    id: 'gelato', name: 'Gelato', color: '#d9a05b', sheet: diamond,
    steps: [
      { text: 'Piega a metà in verticale, poi riapri. La riga ti farà da guida.', folds: [f([1, 0], [-1, 0], { crease: true })] },
      { text: 'Porta i due bordi in basso sulla riga centrale.', folds: both([1, 0], [0, R]) },
      { text: 'Piega dietro la punta in alto.', folds: [f([0, 1], [0, 0.56], { behind: true })] },
    ],
    done: 'Colora il gelato del tuo gusto preferito.',
  },
  {
    id: 'pinguino', name: 'Pinguino', color: '#2f4a7d', sheet: diamond,
    steps: [
      { text: 'Piega verso l’interno i due angoli laterali: sono le ali.', folds: both([1, 0], [0.24, -0.2]) },
      { text: 'Piega in giù la punta in alto: è la testa.', folds: [f([0, 1], [0, 0.2])] },
      { text: 'Piega dietro la punta in basso.', folds: [f([0, -1], [0, -0.4], { behind: true })] },
    ],
    done: 'Disegna gli occhi.',
    marks: [{ ...dot(-0.11, 0.49, 0.03), light: true }, { ...dot(0.11, 0.49, 0.03), light: true }],
  },
  {
    id: 'balena', name: 'Balena', color: '#2f86d1', sheet: diamond,
    steps: [
      { text: 'Piega a metà in orizzontale, poi riapri. La riga ti farà da guida.', folds: [f([0, -1], [0, 1], { crease: true })] },
      { text: 'Porta i due bordi a sinistra sulla riga centrale.', folds: [f([0, 1], [R, 0]), f([0, -1], [R, 0])] },
      { text: 'Piega la punta a destra sopra i due lembi.', folds: [f([1, 0], [2 * R - 1, 0])] },
      { text: 'Piega a metà, dal basso verso l’alto.', folds: [f([R, R - 1], [R, 1 - R])] },
      { text: 'Piega in su la punta a sinistra: è la coda.', folds: [f([-1, 0], [-0.7, 0.42])] },
    ],
    done: 'Disegna l’occhio.',
    marks: [dot(0.2, 0.2)],
  },
  {
    id: 'bicchiere', name: 'Bicchiere', color: '#1f9e8f', sheet: diamond,
    steps: [
      { text: 'Porta l’angolo in basso su quello in alto.', folds: [f([0, -1], [0, 1])] },
      { text: 'Porta l’angolo sinistro sul bordo destro: il lato in alto del lembo dev’essere orizzontale.', folds: [f([-1, 0], [R, 1 - R])] },
      { text: 'Fai lo stesso con l’angolo destro.', folds: [f([1, 0], [-R, 1 - R])] },
      { text: 'Piega in giù solo il primo strato in alto e infilalo nella tasca, sotto i due lembi.', folds: [f([0, 1], [0, 1 - 2 * R], { top: 1, tuck: true })] },
      { text: 'Piega dietro l’altro strato.', folds: [f([0, 1], [0, 1 - 2 * R], { behind: true })] },
    ],
    done: 'Aprilo premendo sui lati. Con carta da forno puoi berci davvero.',
  },
  {
    id: 'cuore', name: 'Cuore', color: '#d92f3a', sheet: diamond,
    steps: [
      { text: 'Porta l’angolo in alto al centro del foglio.', folds: [f([0, 1], [0, 0])] },
      { text: 'Porta l’angolo in basso sul bordo in alto.', folds: [f([0, -1], [0, 0.5])] },
      { text: 'Piega in su i due lati, lungo la linea centrale.', folds: both([0.75, -0.25], [0, 0.5]) },
      { text: 'Piega dietro le due punte in alto e i due angoli laterali.', folds: [...both([0.25, 0.75], [0.23, 0.57], { behind: true, top: 9 }), ...both([0.625, 0.375], [0.48, 0.33], { behind: true })] },
    ],
    done: 'Scrivi un messaggio sul retro e regalalo.',
  },
  {
    id: 'aereo', name: 'Aereo', color: '#6b57c8', sheet: a4, paper: 'un foglio A4', turn: 38,
    steps: [
      { text: 'Piega a metà in verticale, poi riapri. La riga ti farà da guida.', folds: [f([Math.SQRT1_2, 0], [-Math.SQRT1_2, 0], { crease: true })] },
      { text: 'Porta i due angoli in alto sulla riga centrale.', folds: both([Math.SQRT1_2, 1], [0, 1 - Math.SQRT1_2]) },
      { text: 'Porta di nuovo i due bordi obliqui sulla riga centrale.', folds: both([Math.SQRT1_2, 1 - Math.SQRT1_2], [0, 0]) },
      { text: 'Piega a metà, da destra a sinistra.', folds: [f([Math.SQRT1_2, -1], [-Math.SQRT1_2, -1])] },
      { text: 'Piega la prima ala verso destra, lasciando una striscia da impugnare.', folds: [f([-Math.SQRT1_2, -1], [Math.SQRT1_2 - 0.24, -1], { top: 1, pick: [-0.68, -0.8] })] },
      { text: 'Piega l’altra ala dietro, allo stesso modo.', folds: [f([-Math.SQRT1_2, -1], [Math.SQRT1_2 - 0.24, -1], { behind: true })] },
      { text: 'Apri le ali e guardalo dall’alto.', folds: [{ open: 0.12, like: 2 }] },
    ],
    done: 'Impugnalo da sotto e lancialo.',
  },
  {
    id: 'elmo', name: 'Elmo', color: '#3c8c4e', sheet: diamond,
    steps: [
      { text: 'Porta l’angolo in alto su quello in basso.', folds: [f([0, 1], [0, -1])] },
      { text: 'Porta i due angoli laterali sulla punta in basso.', folds: both([1, 0], [0, -1]) },
      { text: 'Piega in su i due lembi, fino alla punta in alto.', folds: both([0, -1], [0, 0], { top: 1, pick: [0.05, -0.9] }) },
      { text: 'Piega le due punte verso l’esterno: sono le corna.', folds: both([0, 0], [0.42, -0.26], { top: 1, pick: [0.03, -0.06] }) },
      { text: 'La punta in basso ha due strati. Piega in su solo quello davanti.', folds: [f([0, -1], [0, -0.2], { top: 1 })] },
      { text: 'Piega in su ancora una volta lo stesso strato: è il bordo dell’elmo.', folds: [f([0, -0.6], [0, -0.4], { top: 1, pick: [0, -0.55] })] },
      { text: 'Resta il triangolo dietro. Piegalo in su e infilalo dentro l’elmo, dove metteresti la testa.', folds: [f([0, -1], [0, 0], { tuck: true })] },
    ],
    done: 'Con un foglio di giornale quadrato puoi indossarlo.',
  },
];
