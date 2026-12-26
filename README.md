# The Visual Effects Library

A bookshop of 132 visual techniques on 16 shelves. Every book has a before and after you can drag, drawn by code in this repository.

Run it locally with Node:

```
npm install
npm run dev            # http://localhost:5173
npm run build          # writes dist/, then open dist/index.html directly
npm test               # data checks: links, plates, search, coverage of list.md
npm run test:browser   # drives the built page in Chrome, takes a few minutes
```

## Adding a book

1. Write the demo in `src/demos/<shelf>.js`. A shader demo has `glsl`. A drawing demo has `make(k, R)`, where `k` is 0 for before and 1 for after.
2. Add the record in `src/data/<shelf>.js` with the same id. `demo.kind` is `real` if the code computes the technique, or `concept` if it only illustrates it.
3. Run `npm run plates -- <id>` to print the cover, then `npm test`.

A new shelf needs one more entry in `src/data/index.js` (and its motif in `src/ui/motifs.js`).

## Layout

- `src/data` – book records and search. `seed-audit.js` lists terms from `list.md` that were merged or left out, with reasons.
- `src/demos` – one demo per book, used for both the cover plate and the live version.
- `src/engine` – WebGL 2 renderer, 2D simulation runner, and the stage that runs a demo in an open book.
- `src/ui` – comparison slider, book cover, shelf, open book.
- `public` – page, fonts, textures and printed plates.

The fonts in `public/fonts` are under the SIL Open Font License. Their license texts are beside them.
