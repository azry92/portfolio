---
paths:
  - "src/pages/fun.astro"
  - "src/components/ArtworkGallery.astro"
  - "src/components/ArtworkIndex.astro"
  - "src/scripts/artwork-gallery.ts"
  - "portfolio-content/fun/**"
---

# Fun gallery

Spec for `/fun`: a gallery of one wall, one label and an index. Global rules are in the root `CLAUDE.md`; buttons and widths in `layout.md`.

## Content
- `fun/index.md` lists pieces grouped by `group`, groups in this order: Exhibitions, Personal, Typography, Cover art, Concept, Client campaign. Order inside a group is the author's. The index takes groups in first-appearance order, so the file order is the page order.
- `year` is optional and shows after the group: "Personal, 2024".
- **Address**: each piece's hash is its image file name without the extension (`./images/saloma.avif` → `/fun#saloma`). It is read from the raw frontmatter path in `content.config.ts`, because the built file name carries Astro's content hash. Renaming an image file changes a shared link; rename deliberately. Two pieces with one file name fail the build, naming both.

## Layout
- **From 900px**: the wall takes columns 1–9, rows 1–2; the label takes columns 10–12: h1 and intro at the top, then counter ("07 / 32", tabular figures), title, group line and Previous/Next/Shuffle at the bottom, level with the wall's bottom edge. The wall is the viewport less the measured header and 80px of air (32 above, 48 below), 320–1000px. The piece sits flush left at its own ratio, centred in the wall height, with no frame, border, shadow or radius.
- **Below 900px**: one column: h1 and intro, wall, label. The wall height is fixed for every piece (the narrowest piece's height at full width, capped at 70svh) so the controls hold still from piece to piece. It is also capped so a `/fun#piece` link lands with the piece and Previous/Next on one screen: the viewport less the header, 16px of air above and below, the 24px gap and the label down to the Previous/Next row (`--label-lead`, measured by the bootstrap with the tallest title and group of any piece, so the wall keeps one height when a title wraps).
- The zoom link is exactly the piece's box: only the artwork opens the lightbox.
- **Index**: section 01 (number only), h2 "Index", one row per group with hairlines between rows. From 900px the group name takes columns 1–3 and thumbnails 4–12. Thumbnails are 96px tall (120px from 900px) at natural width; the piece on the wall gets `aria-current` and a 2px black outline at offset 0, distinct from the red focus ring.

## Behaviour
- The inline bootstrap paints the right piece first: the hash's piece, else a random one, with eager loading and high fetch priority. It also measures the sticky header into `--header-measured`.
- Previous/Next follow content order and wrap; Shuffle draws from a bag, so every piece shows once before any repeats. All three `replaceState` the hash.
- Index links stay real links: a plain click `pushState`s the hash, shows the piece, focuses its figure and scrolls to it. `hashchange` (Back, Forward, a typed hash) takes the same path; hashes that are not pieces (`#main`, `#top`) pass by.
- ←/→ step through pieces, yielding to modifier keys, text fields and the open lightbox.
- A swap waits for `image.decode()`, then crossfades 200ms under `prefers-reduced-motion: no-preference`; with reduced motion it swaps and scrolls instantly. Only the neighbours preload.
- The polite live region announces "Saloma, 7 of 32". Per-piece figcaptions are visually hidden once JS runs; the lightbox reads them for its caption.
- Each piece is its own `data-zoom-group`, so the lightbox opens it alone.

## Without JS
Every piece shows stacked with its caption and id; the label is hidden; index links jump to the pieces.

## Images
- Formats: an AVIF `<source>` and a WebP `<img>` srcset (`pictureFormats` in `src/lib/pictureFormats.ts`), never PNG or JPG; `width` is the largest width, so the `<img>` src is one of the set, not a full-size original.
- Wall: widths 480–1920 capped at the source, `sizes` from the wall maths above (100vh stands in for 100svh). Keep `sizesFor` in step with the layout when the wall's size changes.
- Thumbnails: two files, at 120px and 240px tall (1× at either display height, and 2×), capped at the source.
- Lightbox: ZoomLink's 2000px WebP.
