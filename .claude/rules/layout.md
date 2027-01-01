---
paths:
  - "src/layouts/**"
  - "src/components/Site*.astro"
  - "src/components/BackToTop.astro"
  - "src/components/ContactLinks.astro"
  - "src/components/SectionLabel.astro"
  - "src/components/ShortCard.astro"
  - "src/scripts/header-autohide.ts"
  - "src/scripts/site-menu.ts"
  - "src/styles/**"
  - "portfolio-content/tokens.md"
---

# Layout, header, footer, buttons

Spec for widths, the header, the footer, buttons and Back to top. Global rules are in the root `CLAUDE.md`.

- Back to top: a text link (`BackToTop`), "Back to top" with a small up arrow, in the accent red (`--color-accent`, 5.75:1 on the page background; darken only if a token change drops it below 4.5:1), the last thing inside `main` on every page except home, 32px below the pager or last section and above the footer, linking to `#top` on `body`. Not a pill. It keeps the global focus ring. The jump is smooth only under `prefers-reduced-motion: no-preference`.
- Footer (every page, every width): a hairline across the content width, then two groups 32px apart. First, "Let's brew something together.", the email address in full as copyable text, then the contact links 16px below as 48px-tall outline buttons with an icon and a visible label (Email, LinkedIn, CV, Source code; 1px border, accent red fill on hover and `:focus-visible`). Second, the nav links (not on home) with the credit line 12px below. From 900px the first group takes columns 1–6 and the second columns 7–12, bottoms aligned. From 1200px the second group (nav and credit) aligns to the frame’s right edge; the only right-aligned text on the site. Bottom padding is 32px. Full width on home, the wide frame elsewhere.
- Buttons: the primary CTA ("See the work", `.button-primary`) is the only pill (`--radius-pill`). Controls (Shuffle, lightbox buttons) are square outline buttons (`.button-square`, radius 0, 1px border). The one other round control is MotionVideo's play/pause, a small icon pill. Lab's tool tags are pills too, but they are text, not controls. Navigational links that used to be pills (Other Works, Fun, the live site link, the 404's way back) are text links with an arrow (`.link-arrow`). Text links (nav, inline, "Previous", Back to top) stay text. Home work cards are not buttons.
- Widths (tokens in `tokens.md`): `.container` is the wide frame by default (`--content-wide` 1600px, side gutters 24px, 48px from 900px, `--gutter-wide` 100px from 1200px), so a component that misses a class stays capped. Home (hero, Selected work, footer) and the sticky header opt in to `.container--full` (no cap, 16px gutters, 24px from 600px). Running text, captions and the home about stay at `--measure` (68ch); images, figure grids, headings and the hero headline take the full width. Anything that bleeds to the screen edge uses `--page-gutter`, which the container sets; `--gutter` is the column gap only.
- Header: 16px block padding (about 24px of air with the links' own padding), its 1px bottom border the only rule; the first section under it opens with space, not a hairline. `--header-h` in `global.css` holds its measured height. Below 600px it hides after 8px of scrolling down and comes back after a deliberate 24px scroll up, ignoring positions outside 0 to the max scroll so iOS overscroll bounce never reveals it (`header-autohide.ts`: translateY, one passive rAF-throttled scroll listener, `data-hidden`); it stays shown at the top of the page, while the menu is open and while focus is inside it, and with reduced motion it shows or hides without a transition. From 600px it never hides.
