# Ismail Azry: portfolio

The portfolio of Ismail Azry, a product designer in Malaysia who designs and builds e-commerce storefronts.

Live: https://ismailazry.com

## Stack

- [Astro](https://astro.build) with TypeScript, static output, deployed on Vercel.
- Plain CSS with custom properties. The design tokens live in `src/styles/tokens.css`, generated from `portfolio-content/tokens.md`. No Tailwind, no UI kit.
- Content collections load the copy and images from `portfolio-content/`. Each project's folder name is its slug.
- Images go through `astro:assets` as AVIF and WebP with a responsive `srcset`. Each project's social preview is cropped from its cover at build time.
- Designed by me; implemented with AI-assisted coding (Claude Code) against my specs, tokens and reviews.

## Notable pieces

- **Device frames** (`PhoneFrame`, `BrowserFrame`, `DisplayFrame`): drawn in CSS, never images. The geometry scales with the frame's width, and a screenshot fills the screen width exactly, clipped only at the bottom.
- **WorkCover**: one recipe for every project card: a single screenshot cropped to 4:3 from the top, with no frame or border. On home, the card under it sets the outcome's figure large and lines the figures up across the row with subgrid.
- **Fun gallery** (`ArtworkGallery`, `ArtworkIndex`): one piece on the wall with its label, and an index of every piece by group. Each piece has its own address (`/fun#saloma`), so Back, Forward and shared links work. Previous and Next follow the list; Shuffle draws from a bag so nothing repeats until every piece has had its turn. An inline script puts the right piece up before first paint. Without JavaScript, every piece shows in a stack and the index links jump to them.
- **Scoped lightbox** (`Lightbox`, `ZoomLink`): one native `<dialog>` per page. Previous and next step through the images in the same section, or in a `data-zoom-group` when a piece should open on its own. Without JavaScript, each zoom link opens the full image.

## Scores

Lighthouse 12.8, the engine behind PageSpeed Insights, on the live home page. Median of three runs, 21 October 2026.

|         | Performance | Accessibility | Best Practices | SEO |
| ------- | ----------- | ------------- | -------------- | --- |
| Mobile  | 100         | 100           | 100            | 100 |
| Desktop | 100         | 100           | 100            | 100 |

## Run it locally

Needs Node 22.22 or later.

```sh
npm install
npm run dev     # dev server at http://localhost:4321
npm run build   # astro check, then the static build in dist/
```
