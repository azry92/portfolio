---
paths:
  - "src/pages/writing/**"
  - "src/pages/rss.xml.ts"
  - "src/components/Writing*.astro"
  - "src/lib/writing.ts"
  - "src/lib/writing/**"
  - "src/lib/og-card.ts"
  - "src/lib/text-matrix.ts"
  - "src/components/TextMatrix.astro"
  - "src/components/PostMark.astro"
  - "src/scripts/text-matrix-drift.ts"
  - "portfolio-content/writing/**"
---

# Writing

Spec for `/writing`, `/writing/topic/[topic]`, `/writing/[slug]` and `/rss.xml`. Global rules are in the root `CLAUDE.md`; widths and buttons in `layout.md`.

## Content
- One folder per post in `portfolio-content/writing/`, `index.md` plus its images; the folder name is the slug. Fields are in the `writing` schema in `src/content.config.ts`.
- Topics come from `writingTopics` in `src/data/site.ts`, the one list the schema, topic routes and rows share. Copy (title, description, byline, empty state) is the `## Writing` section of `site.md`, transcribed into `writing` in `site.ts`.
- **Every read goes through `getPosts()`** in `src/lib/writing.ts`: pages, topic routes, RSS and OG. It drops drafts unless `astro dev` or `SHOW_DRAFTS=1`, so a draft never reaches a production page, the feed, the sitemap or `/og/`. A draft shown with `SHOW_DRAFTS` gets `noindex`.
- `mark` (with `mark_alt`) is optional: ink on cream with one red line, like *Tender Lover be Gone*. It renders as a text-matrix, never as the image. See Marks below.
- Reading time: `readingTime(body)`, words outside fenced code and footnote markers, 220 a minute, rounded up, at least 1.
- Markdown runs through Astro's Sätteri processor (`astro.config.mjs`), with `figurePlugin` (`src/lib/writing/figure-plugin.mjs`): an image alone in its paragraph with a title becomes `figure` + `figcaption`. Code uses Shiki `github-light-high-contrast` for AA. Case studies have their own parser and are unaffected.

## Index and topic pages
- h1 "Writing" (topic pages: "Writing: Interface", then an "All writing" link), then `WritingList`: one `WritingRow` per post, hairlines between rows. No posts: the empty-state line.
- `WritingRow`, an `article` on `.grid-12`: date (tabular, muted), title as the link (Sora 600) with the dek under it, kind and topics (`WritingTopics`, topic names link to their pages).
  - From 900px: date 1–2, text 3–9, kind and topics 10–12.
  - 600–899px: date in column 1, the rest in 2–4.
  - Below 600px: stacked: date, title, dek, then the muted kind and topics line.
  - The mark, if any, sits under kind and topics, at most 10rem wide from 900px and 8rem from 600px. It is hidden below 600px, where it would be too small to read.
- A topic page exists only when a visible post carries the topic. Topic pages are plain links with no JS. `/writing` loads only the mark drift (see Marks).

## Post page
- One `.grid-12` in a `.container`. Header: the h1 (`--text-display`) and the dek.
- **From 1200px**: header in 1–9; `WritingContents` in 1–3 (sticky under `--header-h` + 24px); the body and the end matter in 4–9; `WritingMeta` in 10–12.
- The mark, if any, sits at the top of the meta column, above the `dl`: in 10–12 from 1200px, and at most 14rem wide below that. It doesn't go beside the header, because it is taller than the h1 and dek and would push the body down.
- **Below 1200px**: header, mark and meta, the contents in a closed `<details>` (summary "Contents" with a +/− marker), body. The same `ol` renders in both wrappers; CSS shows one.
- Contents: the depth-2 headings minus `footnote-label`, numbered 01, 02 by a CSS counter that matches the numbers on the body's h2s.
- Meta: a `dl` of hairline rows: By, Published, Updated, Kind, Topics (links), Reading time.
- After the body: the changelog (dated list), then `WritingPager` (Previous = older, Next = newer, no wrap-around, absent with no neighbours).
- Body (`.post-body`): Hanken Grotesk in the `body` style (16, 18 from 1200px, the same as case studies), max `--measure-text` (27em, about 62 characters). Each h2 opens like a case study chapter: its number above it in the `.section-label` style (CSS counter, empty alt text so screen readers skip it), the heading at `--text-section`, 48px above (64 from 900px); h3 `--text-24`. figcaption 14 muted; blockquote italic with a left hairline (the italic file loads on demand, not preloaded); `pre` monospace, radius 0. Footnotes: a hairline above, their h2 visually hidden, ↩ back links 24px square.
- The h1 tracks -0.01em, like the case study hero. Posts set `ogType="article"` with `published`/`modified`.

## RSS, sitemap, OG
- `/rss.xml`: title, dek, date, link; author as `dc:creator`, never an email.
- `@astrojs/sitemap` drops `/404`.
- `/og/[slug].jpg` covers posts too: `renderPostOg` (`src/lib/og-card.ts`) draws a 1200×630 card with Satori: accent red, the cream IA glyph top left, the title in white Sora 700 (three lines, then an ellipsis) and the byline in Hanken Grotesk, anchored to the bottom edge. Satori needs the static woff files from `@fontsource/sora` and `@fontsource/hanken-grotesk`. A slug may exist in one collection only.

## Marks (text-matrix)
- `src/lib/text-matrix.ts`, called by `TextMatrix.astro` during static render (`PostMark` for posts, `ProjectMark` for case studies, whose SVG has an `alt` and whose letters come from `mark.text`), so it needs no prebuild step and writes no files. It is memoised per mark path, mtime and title.
- The mark is sampled with sharp into a grid of 28 columns, with rows following the mark's aspect ratio and square 10-unit cells. Each cell reads 4×4 subpixels.
  - Darkness is the mean of the normalised grey, so pale-grey paper and cream paper read the same.
    - Cells lighter than 0.82 stay empty.
    - The rest fall into 4 size steps at 45, 65, 85 and 100% of a cell.
  - A cell is red when 2 or more of its subpixels are red (`r > 110` and `r − max(g,b) > 60`). Red cells are drawn at step 3 or above.
- Characters come from the title in uppercase, letters and digits only. They are laid in reading order over filled cells only and loop when the title runs out.
- The output SVG:
  - has one `<text>` per row per step, with an x list, which keeps the element count low;
  - is `aria-hidden` and carries `width`/`height` from the viewBox;
  - has no colours inside. `TextMatrix.astro` fills it from tokens (`--color-text`, and `--color-accent` for `.r`) in Sora 600, and the cream is the page behind it.
- The build fails when a mark is blank, when a title has no letters, or when a mark is over 6 KB gzipped. Each mark's size is logged.
- No mark means no SVG and no fallback; the layout is unchanged.
- Drift (`src/scripts/text-matrix-drift.ts`, `/writing` only):
  - It runs only with `(hover: hover) and (prefers-reduced-motion: no-preference)`.
  - While the pointer is over a mark, a canvas replaces the SVG. Glyphs within 4 cells move up to 0.35 cell toward the pointer and spring back.
  - Its loop is paused off-screen and stopped at rest.
  - Budget 10 KB gzipped; currently about 1.3 KB.
