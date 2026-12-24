# Kami

**[gfabbretti8.github.io/kami](https://gfabbretti8.github.io/kami/)**

Ten origami, one fold at a time. A minimalist website: pick a figure and follow the animated folds. *Kami* (紙) is Japanese for "paper".

- Free, with no ads, no accounts, no cookies and no tracking
- No external resources: the page itself forbids them with a Content Security Policy
- In Italian, French, English and Spanish
- Works offline after the first visit
- Plain HTML, CSS and JavaScript, with no dependencies and no build step

## Run it locally

```bash
npm start
```

Then open http://localhost:4173. You need Python 3 for the local server and Node.js for the tests.

## How it works

The figures are not drawn by hand. Each model in `js/models.js` is a list of folds ("bring this point onto that one"), and `js/fold.js` works out where every layer of paper ends up.

The tests check that at every step the sheet does not tear, no paper goes missing and no flap passes through another layer:

```bash
npm test
```

They prove that a fold is possible, not that it matches the traditional instructions, so trying a model with real paper is always welcome.

## Contributing

Did you fold a model and find a step that is wrong or unclear? [Open an issue](https://github.com/gfabbretti8/kami/issues): just say which figure and which step.

To add a model, put its folds in `js/models.js` and its text in all four languages in `js/lang.js`, run the tests and open a pull request. For now the engine only handles simple folds: no reverse or squash folds, so no crane yet. Please use only traditional models, or your own.

To fix or add a translation, edit `js/lang.js`.

## License

The code is under the [MIT](LICENSE) license. The typeface, [Familjen Grotesk](https://github.com/Familjen-Sthlm/Familjen-Grotesk), has its own: SIL OFL 1.1 (`fonts/OFL.txt`).
