# mahidehassan.github.io

My portfolio: [mahidehassan.github.io](https://mahidehassan.github.io)

It tells one small story. A mug falls from the sky and becomes a cappuccino while you scroll through who I am, my work and my skills.

## How it is built

- **Next.js and TypeScript**, exported as static files for GitHub Pages.
- **Three.js** draws the mug. Its shape, the drink, the foam and the light are all made in code, with no model files.
- **GSAP ScrollTrigger** connects the scroll to the mug, forwards and backwards.
- **Lenis** makes the page glide after the mouse wheel and the keys.
- **SCSS**. The colours are in `src/app/globals.scss`, and the shared sizes and mixins are in `src/styles/_shared.scss`.

The text comes first and the 3D loads after it. Without WebGL, without scripts or with animations turned off, every word and link is still there.

| Where | What |
|---|---|
| `src/content` | All text, project facts and picture details |
| `src/mug` | The 3D mug and its scroll journey, with tests |
| `src/portrait` | The portrait made of coffee beans, with tests |
| `src/components` | Menu, pictures, the mug on the page and the checkout demo |
| `src/app` | The home page, the project stories and their styles |
| `src/styles` | What every style file shares |
| `docs/PORTFOLIO-PLAN.md` | The work plan and what has been checked |

## Run it

You need Node 22.18 or newer.

```bash
npm install
npm run dev
```

`npm test` runs the tests, `npm run typecheck` checks the types, and `npm run build` writes the site to `out/`. A push to `main` tests, builds and publishes it.

The checkout on the Twelve Clothing page, the Nidle screens and the new Payra Port screens are 2026 redesign concepts with sample data.
