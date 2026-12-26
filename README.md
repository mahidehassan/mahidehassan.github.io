# mahidehassan.github.io

My portfolio: [mahidehassan.github.io](https://mahidehassan.github.io)

It tells one small story. A mug falls from the sky and becomes a cappuccino while you scroll through who I am, my work and my skills.

## How it is built

- **Astro and TypeScript**, built as static files for GitHub Pages.
- **React** runs only the checkout demo. No other page loads it.
- **Three.js** draws the mug. Its shape, the drink, the foam and the light are all made in code, with no model files.
- **GSAP ScrollTrigger** connects the scroll to the mug, forwards and backwards.
- **Lenis** makes the page glide after the mouse wheel and the keys.
- **SCSS**. The colours are in `src/styles/globals.scss`, and the shared sizes and mixins are in `src/styles/_shared.scss`.

The text comes first and the 3D loads after it. Without WebGL, without scripts or with animations turned off, every word and link is still there.

| Where | What |
|---|---|
| `src/content` | All text, project facts and picture details |
| `src/mug` | The 3D mug and its scroll journey, with tests |
| `src/portrait` | The portrait made of coffee beans, with tests |
| `src/pages` | The home page, the project stories and the page for a wrong address |
| `src/layouts` | What every page shares: the head, the fonts and the choice about motion |
| `src/components` | Menu, pictures, the mug on the page and the checkout demo |
| `src/scripts` | What starts on each page: the menu, the gliding, the mug and the portrait |
| `src/lib` | Small helpers for motion, pictures and loading, and the sums of the checkout, with tests |
| `src/styles` | The styles of the site, the home page and the stories, and what they share |

## Run it

You need Node 22.23.4 or newer, and pnpm.

```bash
pnpm install
pnpm dev
```

`pnpm test` runs the tests, `pnpm typecheck` checks the types, and `pnpm build` writes the site to `dist/`. `pnpm preview` shows that build. A push to `main` tests, checks, builds and publishes it.

The checkout on the Twelve Clothing page, the Nidle screens and the new Payra Port screens are 2026 redesign concepts with sample data.
