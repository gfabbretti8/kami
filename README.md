# Kami

*Kami* (紙) in giapponese significa "carta".

Dieci origami, una piega alla volta. Un sito minimalista: scegli una figura e segui le pieghe animate.

- Gratis, senza pubblicità, senza account, senza cookie e senza tracciamento
- Nessuna risorsa esterna: la pagina stessa lo vieta con una Content Security Policy
- In italiano, francese, inglese e spagnolo
- Funziona offline dopo la prima visita
- HTML, CSS e JavaScript senza dipendenze e senza build

## Provarlo

```bash
npm start
```

Poi apri http://localhost:4173.

## Come funziona

Le figure non sono disegnate a mano. Ogni modello in `js/models.js` è un elenco di pieghe ("porta questo punto su quest'altro") e `js/fold.js` calcola dove finisce ogni strato di carta.

I test controllano che a ogni passo il foglio non si strappi, non perda carta e che nessun lembo passi attraverso un altro strato:

```bash
npm test
```

## Contribuire

Hai provato un modello con la carta e un passo non torna, o non è chiaro? [Apri una segnalazione](https://github.com/gfabbretti8/kami/issues): basta dire quale figura e quale passo.

Per aggiungere un modello, inserisci le pieghe in `js/models.js` e i testi nelle quattro lingue in `js/lang.js`, lancia i test e apri una pull request. Per ora il motore gestisce solo pieghe semplici: niente pieghe rovesciate o schiacciate, quindi niente gru. Usa solo modelli tradizionali, o tuoi.

## Licenza

Codice con licenza [MIT](LICENSE). Il carattere ha una licenza a parte:  [Familjen Grotesk](https://github.com/Familjen-Sthlm/Familjen-Grotesk), licenza SIL OFL 1.1 (`fonts/OFL.txt`).
