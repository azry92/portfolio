---
paths:
  - "src/pages/other-works/index.astro"
  - "src/components/WorkIndex.astro"
  - "src/scripts/work-index.ts"
  - "src/lib/work-*.ts"
  - "portfolio-content/case-studies/**"
  - "portfolio-content/other-works/**"
  - "portfolio-content/lab/**"
---

# All work

Spec for `/other-works`, the index of all work. The address keeps its old name so links keep working. Global rules are in the root `CLAUDE.md`.

- The idea is the AT Auto Shoppe finder turned on the portfolio: the store asks "does it fit my truck?", this page asks "does this work fit my role?". It is a readable table, not a thumbnail wall: no covers, no cards.
- Rows come from `getWorkRows()` (`src/lib/work-index.ts`): every case study, Lab build and other work, newest first by the last year it ran, then in collection and `order` order. Never type a row or a count by hand.
- Each piece's frontmatter has an `index` block: `fit` (one or more of `workFits` in `site.ts`), `made` (a few words) and an optional `evidence`. Without `evidence`, a case study shows its `glance.outcome` and a Lab build its build time. Lab builds also carry a `year`. Tag a piece `code` only if its code was written by hand or with an AI tool, never for a Wix build.
- Filter: `.button-square` buttons with `aria-pressed`, one at a time, each with its count; the pressed one is filled. A `role="status"` line announces the result. The choice lives in the address (`/other-works#code`), so a filtered list can be linked. Without JavaScript the buttons are hidden and every row shows.
- Layout: below 1200px each row stacks (title and year, what I made and platform, then evidence); from 1200px the table sits on the twelve columns as 3, 3, 2, 1 and 3. The ARIA roles keep it a table in both. The title's link covers its row, and the focus ring draws round the row.
