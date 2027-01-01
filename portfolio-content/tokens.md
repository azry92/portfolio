# Tokens
## Site colours (the portfolio itself, not the client brands)
| Role | Hex | Used for |
|---|---|---|
| bg | #F0EEE9 | page background, footer |
| surface | #FFFFFF | cards, panels |
| surface-inverse | #16171A | dark sections |
| text | #000000 | body text on bg and surface |
| text-inverse | #F0EEE9 | text on surface-inverse |
| text-muted | #424242 | captions, metadata |
| accent | #B51C1C | links, focus ring |
| accent-deep | #640F0F | hover and pressed states |
| pattern-grey | #D9D9D9 | hero band, contact circles, short cards |
| pattern-black | #000000 | hero glyph states |
| pattern-cream | #F7F5F0 | hero glyph states |
| border | #D6D2CA | dividers |
| status | #1A7F37 | "Open to roles" dot |

The accent red comes from my own red-and-black paintings.
## Type
- Display: Sora, weights 600 (up to 24px) and 700 (above)
- Body: Hanken Grotesk, weights 400 and 600 plus italic (blockquotes in writing posts)
- Scale (px): 14 / 16 / 18 / 20 / 24 / 32 / 40 / 48 / 64 / 80 / 96 / 128
- Display steps: name about 92 to 180 (the home h1's two-line name, the largest text on the site; sized so ISMAIL fits at 360); hero 48 to 128 (About headline); page h1 32 to 80; section h2 32 to 48; labels 14. Headings contrast by scale; subtitles and subheads by the muted colour.
- Reading size (`--text-reading`): 16, 18 from 1200px, case study prose and writing post bodies
- Line height: body 1.6, UI text and captions 1.4, headings 1.15
- Text styles (`--type-*`, set with the `font` shorthand; use one of these before setting a size by hand):

| Style | Size | Weight | Line height | Face | Used for |
|---|---|---|---|---|---|
| small | 14 | 400 | 1.4 | Hanken Grotesk | captions, fact names, footer |
| label | 14 | 600 | 1.4 | Hanken Grotesk | uppercase labels, table heads, step numbers, spec plate values |
| body | 16 | 400 | 1.6 | Hanken Grotesk | short text, table cells |
| strong | 16 | 600 | 1.4 | Hanken Grotesk | nav, the header name, buttons, links, fact values |
| reading | 16, 18 from 1200px | 400 | 1.6 | Hanken Grotesk | prose, intros, subtitles, chapter subheads, rules |
| title | 24 | 600 | 1.15 | Sora | h3, card and stage titles, the hero claim |
| section | 32 to 48 | 700 | 1.15 | Sora | h2, every outcome figure |
| display | 32 to 80 | 700 | 1.15 | Sora | page h1, the lead stat |

- Eight styles cover the site. Subtitles and subheads share the reading style with the prose and differ by the muted colour, so tone carries that step, not size. Only the home name, code and the text-matrix marks set a size of their own.
## Motion
- Durations: fast 150ms (hover and focus), base 200ms (one thing replacing another), slow 400ms and reveal 900ms (the home hero).
- Easing: ease-out by default; `--ease-reveal` for the hero panel, `--ease-draw` for the glyph outline.
- Nothing moves under `prefers-reduced-motion: reduce`.
## Spacing (px)
4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128
## Shape
- Radius: 0 on cards, frames, covers, figures and controls. Pill (999) only on the primary CTA ("See the work"). Device frames (PhoneFrame, DisplayFrame) keep their own hardware corners; colour swatches stay circles.
- Border width: 1
- Rule: 1px solid border colour, between sections and between list rows (never above and below every row).
## Grid
- 12 columns from 900px, 4 columns from 600px, 1 column below. Column gap = gutter (16px, 24px from 768px).
## Layout
- Content width (`--content-wide`): 1600, the default frame for case studies, Other Works, Fun, the 404 and their footer. Side gutter 24 below 900px, 48 from 900px, 100 (`--gutter-wide`) from 1200px.
- Home (hero, Selected work, footer) and the sticky header: full width, no cap. Side gutter 16 below 600px, 24 from 600px.
- Running text: max 68ch (`--measure`) inside either frame; writing post bodies max 27em (`--measure-text`, about 62 characters of Hanken Grotesk). Only images, figure grids, headings and the hero headline use the full width.
- Text is flush left, ragged right. No centring, no justification.
- Sections open with a hairline and a numbered label ("02 / Process"), numbered per page from 01.
