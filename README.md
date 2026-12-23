# mahidehassan.github.io

My portfolio: [mahidehassan.github.io](https://mahidehassan.github.io)

Most portfolios show screenshots. This one lets you use small working pieces of my projects: watch a blueprint become a finished page, ring up a sale, or time a sewing line.

## How it is built

- **Next.js and TypeScript**, exported as static files for GitHub Pages.
- **CSS Modules** with a small set of tokens in `src/app/globals.css`.
- **Scroll motion in CSS** (`animation-timeline: view()`). Motion drives the scenes that need exact scroll progress: the hero board, the Lighthouse score and the sewing line. The 3D is plain CSS transforms.
- **Accessibility:** every demo works with a keyboard, and all motion respects `prefers-reduced-motion`.

| Where | What |
|---|---|
| `src/content` | All text, project facts and image details |
| `src/lib` | Cart, work study and sewing line calculations, with tests |
| `src/components` | The hero, project scenes and demos |
| `src/app/work/[slug]` | Case study pages |

## Run it

```bash
npm install
npm run dev
```

`npm test` runs the unit tests, and `npm run build` writes the site to `out/`. A push to `main` tests, builds and deploys it.

The checkout and work study demos are 2026 redesign concepts with sample data.
