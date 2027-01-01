---
paths:
  - "src/pages/work/**"
  - "src/components/CaseStudy*.astro"
  - "src/components/ChapterHeader.astro"
  - "src/components/ProjectMark.astro"
  - "src/components/ProjectQuote.astro"
  - "src/components/StatCards.astro"
  - "src/components/RuleList.astro"
  - "src/components/ScrollSteps.astro"
  - "src/components/StageRows.astro"
  - "src/components/DataTable.astro"
  - "src/scripts/scroll-steps.ts"
  - "src/lib/case-study/**"
  - "portfolio-content/case-studies/**"
---

# Case studies

Spec for `/work/[slug]`. Frames and rows are in `frames.md`. Global rules are in the root `CLAUDE.md`.

- Case study hero: the h1 is the project name alone (`title`); an optional `subtitle` sits under it as a `<p>`, not a heading (the home card name and meta description don't use it). An optional `glance` (problem, did, outcome; one line each) sits directly under the h1 at every width, so a phone reader sees the outcome in the first screen. The outcome links to the stat cards chapter when the case study has one. `summary` stays the home card and meta description line. Below 600px the hero visual sits between the glance and the overview (title, glance, visual, overview, meta, mark); from 600px it follows the copy (title and glance, overview beside the mark, meta, visual); from 1200px the title and glance take columns 1–8 with the mark in 9–12, then the overview and the meta (hairline rows, two across) in 1–5 beside the visual in 7–12. The hero sits on the page cream: no accent band. The project `accent` appears only in the rules of tables (`DataTable`) and menu trees (`MenuTree`); section labels carry no colour square.
- Project mark (`mark` in the frontmatter: `image`, `text`, `alt`, `source`; `ProjectMark`): one per case study, a drawing from the project set in words from the project. Both must be traceable: AT Auto Shoppe is a wheel in a search from its own finder (the Lab recording), PLANETSTEWARDS is Earth and its debris in "human interventions", Precious Wedding is a speech bubble and ring in "Chat with us". `image` is an SVG on a 10-unit grid, 280 wide, black with one part in red, drawn to cell edges so the letters stay one size; it is sampled, never shipped. Rendering is the writing section's text-matrix (`writing.md`, Marks). The SVG is an image with `alt`, and `source` is its visible caption. At most 14rem wide below 600px. Never behind text, no motion.
- Quote (`quote` in the frontmatter: `text`, `name`, `role`, `relationship`, `linkedin`; `ProjectQuote`): sits under the mark. All five fields are required and nothing shows without them. Use only real words the person agreed to publish, never a placeholder.
- Case study chapters: each `##` is a chapter (h2), numbered from its order by `ChapterHeader` (the overview in the hero is 01); never type a number into the heading (the build stops on a case study `##` that opens with one). A chapter's one-line subhead is a `> line` directly under its `##` (after its layout note), rendered as `<p class="subhead">`, never a blockquote or a heading. Headings run h1 > h2 (chapters) > h3 (subsections, stages). `<!-- layout: numbered rules -->` draws a list as `RuleList`: a real `<ol>`, number then rule, hairlines between rules. Stat cards take "Figure: label" or a bold figure; a line above them is their muted source, a line after them (blank line before it) is body.
- Scrolling steps (`<!-- layout: scrolling steps, sticky phone left -->` on a stage or a chapter, `ScrollSteps` + `scroll-steps.ts`): one run of phones, each image with its own italic caption as the step text (first sentence in semibold, step number in the accent red); the stage caption follows the last step. Every step holds its own phone and real `<img>`, nothing aria-hidden. Below 600px a snap row; from 600px phone beside text, hairlines between; without JS that layout holds at every width. From 900px with JS the phones share one sticky cell (columns 1–4) beside the scrolling texts (6–11); one IntersectionObserver sets `data-active` on the step at mid-viewport and CSS shows its phone (opacity crossfade only under `prefers-reduced-motion: no-preference`, instant otherwise). No extra tab stops: focusing a step's zoom link activates it and scrolls its text into view.
- Case study rhythm below 600px: sections 32px block padding with 24px between blocks (48 and 32 from 600px); stage rows 48px padding and 48px between stages, a hairline between stages. Stat cards are open cells under hairlines (no fill, no box), two per row with the lead (and an odd last card) across both; from 1200px the lead takes columns 1–7. Stacked tables show middle columns as "Name: value" lines and set the last column off with an accent rule. Heading sizes don't change. Scoped to case study components; other pages keep their own mobile spacing.
