---
paths:
  - "src/components/PhoneFrame.astro"
  - "src/components/BrowserFrame.astro"
  - "src/components/DisplayFrame.astro"
  - "src/components/DeviceRow.astro"
  - "src/components/FigureGrid.astro"
  - "src/components/Figure.astro"
  - "src/components/StageRows.astro"
  - "src/components/ScrollSteps.astro"
  - "src/components/LabelledStack.astro"
  - "src/components/LabelledScreens.astro"
  - "src/components/PhonesThenBrowser.astro"
  - "src/components/ScreenSheet.astro"
  - "src/components/MediaAside.astro"
  - "src/components/IdentityBento.astro"
  - "src/components/CaseStudyBlocks.astro"
  - "src/lib/other-works/**"
  - "src/styles/global.css"
---

# Device frames and image rows

Spec for PhoneFrame, BrowserFrame, phone rows and snap rows. Global rules are in the root `CLAUDE.md`.

- Device frames are components, never images. PhoneFrame models the iPhone 17 Pro: screen ratio 1206:2622, outer corner radius about 13% of frame width, thin even black bezel (about 2.5% of width), aluminium edge as a 1–2px outer ring in a neutral grey, Dynamic Island as a black pill centred near the top (about 30% of screen width, 3% of screen height). A top safe-area strip (solid, empty band behind the Dynamic Island, default 6% of screen height, set by the `safeArea` prop, 0 to remove) keeps screenshot content below the island. No status bar, no side buttons, no shadow beyond one soft drop shadow. BrowserFrame: thin top bar with three dots, no URL text; the one exception is an optional short `label` after the dots (site · platform, e.g. "AT Auto Shoppe · Shopify"), used only by Lab. Screenshots fill the screen width exactly (width 100%, height auto), aligned top, clipped only at the bottom. Never crop the sides. One named exception: email screenshots may use PhoneFrame's `fitTo` (on an Other Works aside, `fitPhones: true` in `compositions.ts`, as in MBFW's Bridepay section), so the screen takes the email's height instead of the iPhone ratio and a short email leaves no empty band. App screens may not; they keep the iPhone ratio.
- Phone rows: from 600px, phones at their max width with a 48px gap, centred; in a narrow column they shrink evenly so the gap holds. Rows in one group (e.g. stage rows) can share a column count so phones match in size. Below 600px, a row of 2 sits 2 per row; a row of 3 or more becomes a snap row.
- Below 600px, rows of 2 images stack to one column and rows of 3 or more become a snap row, unless a layout note says otherwise. Uniform rows (logos) and single-column runs stay as they are.
- Snap rows (below 600px, the `.snap-row` utility in `global.css`): CSS only, one horizontal row with scroll snap. Two phones plus a peek, or one image (or one labelled group) plus about 16% of the next. The row runs out to the screen edges. Its affordance is the peek and a thin scrollbar; no "swipe" labels, counters or dots. Captions stay with their own figure, step numbers stay in step captions. Keyboard access comes through each slide's zoom link, so no extra tab stops. Applies to FigureGrid (and through it StageRows), ScrollSteps and LabelledStack.
