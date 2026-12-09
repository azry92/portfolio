---
paths:
  - "src/pages/writing/**"
  - "src/pages/rss.xml.ts"
  - "src/components/Writing*.astro"
  - "src/lib/writing.ts"
  - "src/lib/writing/**"
  - "src/lib/og-card.ts"
  - "portfolio-content/writing/**"
---

# Writing

Spec for `/writing`, `/writing/topic/[topic]`, `/writing/[slug]` and `/rss.xml`. Global rules are in the root `CLAUDE.md`; widths and buttons in `layout.md`.

## Content
- One folder per post in `portfolio-content/writing/`, `index.md` plus its images; the folder name is the slug. Fields are in the `writing` schema in `src/content.config.ts`.
- Topics come from `writingTopics` in `src/data/site.ts`, the one list the schema, topic routes and rows share. Copy (title, description, byline, empty state) is the `## Writing` section of `site.md`, transcribed into `writing` in `site.ts`.
- **Every read goes through `getPosts()`** in `src/lib/writing.ts`: pages, topic routes, RSS and OG. It drops drafts unless `astro dev` or `SHOW_DRAFTS=1`, so a draft never reaches a production page, the feed, the sitemap or `/og/`. A draft shown with `SHOW_DRAFTS` gets `noindex`.
- `mark`/`mark_alt` are schema only; nothing renders them yet.
- Reading time: `readingTime(body)`, words outside fenced code and footnote markers, 220 a minute, rounded up, at least 1.
- Markdown runs through Astro's Sätteri processor (`astro.config.mjs`), with `figurePlugin` (`src/lib/writing/figure-plugin.mjs`): an image alone in its paragraph with a title becomes `figure` + `figcaption`. Code uses Shiki `github-light-high-contrast` for AA. Case studies have their own parser and are unaffected.

## Index and topic pages
- h1 "Writing" (topic pages: "Writing: Interface", then an "All writing" link), then `WritingList`: one `WritingRow` per post, hairlines between rows. No posts: the empty-state line.
- `WritingRow`, an `article` on `.grid-12`: date (tabular, muted), title as the link (Sora 600) with the dek under it, kind and topics (`WritingTopics`, topic names link to their pages).
  - From 900px: date 1–2, text 3–9, kind and topics 10–12.
  - 600–899px: date in column 1, the rest in 2–4.
  - Below 600px: stacked: date, title, dek, then the muted kind and topics line.
- A topic page exists only when a visible post carries the topic. All plain links; no JS.

## Post page
- One `.grid-12` in a `.container`. Header: the h1 (`--text-display`) and the dek.
- **From 1200px**: header in 1–9; `WritingContents` in 1–3 (sticky under `--header-h` + 24px); the body and the end matter in 4–9; `WritingMeta` in 10–12.
- **Below 1200px**: header, meta, the contents in a closed `<details>` (summary "Contents" with a +/− marker), body. The same `ol` renders in both wrappers; CSS shows one.
- Contents: the depth-2 headings minus `footnote-label`, numbered 01, 02 by a CSS counter that matches the numbers on the body's h2s.
- Meta: a `dl` of hairline rows: By, Published, Updated, Kind, Topics (links), Reading time.
- After the body: the changelog (dated list), then `WritingPager` (Previous = older, Next = newer, no wrap-around, absent with no neighbours).
- Body (`.post-body`): `--font-text` at `--text-reading` (18, 20 from 900px), `--leading-text`, max `--measure-text`. h2 in Sora with its number; figcaption Inter 14 muted; blockquote serif italic with a left hairline; `pre` monospace, radius 0. Footnotes: a hairline above, their h2 visually hidden, ↩ back links 24px square.
- Source Serif 4 loads (and preloads, upright only) on post pages alone, through BaseLayout's `head` slot. Posts set `ogType="article"` with `published`/`modified`.

## RSS, sitemap, OG
- `/rss.xml`: title, dek, date, link; author as `dc:creator`, never an email.
- `@astrojs/sitemap` drops `/404`.
- `/og/[slug].jpg` covers posts too: `renderPostOg` (`src/lib/og-card.ts`) draws a 1200×630 card with Satori: accent red, the cream IA glyph top left, the title in white Sora 700 (three lines, then an ellipsis) and the byline in Inter, anchored to the bottom edge. Satori needs the static woff files from `@fontsource/sora` and `@fontsource/inter`. A slug may exist in one collection only.
