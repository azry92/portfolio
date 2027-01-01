# Portfolio: Ismail Azry

Personal portfolio for "Product Designer, Web & E-commerce | Shopify Design & Build". Audience: hiring managers for Product Designer, Design Technologist and Frontend UI Engineer roles in Malaysia. The code is part of the portfolio and will be read.

## Stack
- Astro + TypeScript, static output.
- Plain CSS with custom properties. Tokens live in `src/styles/tokens.css`, generated from `portfolio-content/tokens.md`. No Tailwind, no UI kits.
- Content collections for case studies, other works, fun, lab, about and writing. Loaded from `portfolio-content/` via glob loaders in `src/content.config.ts`; the folder name is the slug.
- Images through `astro:assets` (`<Image>`/`<Picture>`), AVIF with a WebP fallback and responsive `srcset`: every `<Picture>` spreads `pictureFormats` (`src/lib/pictureFormats.ts`), so no PNG or JPG variants are built.
- Deploy: Vercel, auto-deploy from `main`.

## Source of truth
- Copy and frontmatter: `portfolio-content/**/index.md`. Do not rewrite copy; flag issues instead.
- Visual intent: `<!-- layout: ... -->` notes in the Markdown, plus `portfolio-content/references/*.png`.
- `references/` images are layout reference only. Never import or ship them. The folder is git-ignored.
- Brand assets that do ship: `portfolio-content/brand/` (`logo.svg`, `glyph-ia.svg` with paths `id="I"` and `id="A"`).
- Home page layout and hero motion: the Home layout section of `portfolio-content/site.md`.
- `tokens.md`, `references/` and this file override any skill's defaults. Use skills for craft, not brand choices.
- `design-taste-frontend` (taste) is review only in this repo: it may audit pages in a browser and list issues, but never builds, never copies its kit into `public/`, and never runs its gate or starter scripts. Drop any finding that conflicts with this file or `tokens.md`: its house rules (no captions, dealt palette and fonts, one section per screen, stand-in photos) do not apply here.
- Matt Pocock skills allowed here: grilling, prototype (scratch only, never in `src/` or committed), handoff, diagnosing-bugs, writing-for-agents, improve-codebase-architecture, codebase-design, retro. Use tdd or implement only when `package.json` has a test script; `npm run build` is always a check. Do not run setup-matt-pocock-skills or domain-modeling here.

## Pages
- `/` home: full-screen hero (`HomeHero`), "01 / Selected work", "02 / Lab" with the GlyphBand, "03 / About", footer. Full spec: `.claude/rules/home.md`.
- `/work/[slug]` case studies: AT Auto Shoppe, PlanetStewards, Precious Wedding.
- `/other-works`: All work, one table of every case study, Lab build and other work, with buttons that filter by skill. Spec: `.claude/rules/work-index.md`.
- `/other-works/[slug]`: MBFW, Atlas IHU Theme.
- `/fun`: gallery: one piece on the wall with its label (counter, title, group and year, Previous/Next/Shuffle), an index of thumbnails by group below; each piece has its own hash. Spec: `.claude/rules/fun.md`.
- `/writing`, `/writing/topic/[topic]`, `/writing/[slug]`, `/rss.xml`, plus the sitemap (`@astrojs/sitemap`): posts from `portfolio-content/writing/`, newest first. Writing is not in the nav yet. Spec: `.claude/rules/writing.md`.
- `/404`: "Page not found" with the way back to the work, beside the "Error404 Dream Not Found" painting, a fixed figure read from the Fun content, captioned with its title and group ("Exhibitions").
- CV PDF download. There is no Lab page: Lab is a home section only, reached by `/#lab`, and it is not in the nav. There is no About page: About is a section on home, reached by `/#about`, listing Experience, Education and Exhibitions. The header nav (Work, About, All work, Fun, Contact, CV) is sticky on every page, home included; the footer nav repeats it.

## Rules
- Semantic HTML: one `h1` per page, landmarks, real lists, `figure`/`figcaption` for images.
- WCAG 2.2 AA: contrast, visible focus states, full keyboard access, `prefers-reduced-motion` respected.
- Responsive from 360 px. Mobile first. No horizontal scroll.
- No text baked into images except genuine UI screenshots. Every image has meaningful alt text.
- JS only where it earns it (lightbox, video play, scrolling steps, the Fun gallery, the All work filter, the mobile menu, the mark drift on /writing); the glyph band and hero glyph are CSS only. Islands, not a SPA.
- Lighthouse 95+ on Performance, Accessibility, Best Practices, SEO.
- British/Malaysian spelling.
- Writing: topics come only from `writingTopics` in `site.ts`, and AI is never one. `draft: true` hides a post from the built site, not from the public repo, so private material stays out of `portfolio-content/` entirely. Posts use the site's faces: Hanken Grotesk for the body, Sora for headings; no third face. Text-matrix renderings are marks, never backgrounds: one per post or case study, next to its title or facts, never behind text, tiled or full-bleed.
- Small components with one job. Name them by what they are (`CaseStudyMeta`, `PhoneFrame`, `FigureGrid`).
- Swiss system (every page): a 12-column grid from 900px (`.grid-12`, gutter-wide gaps; 4 columns from 600px, 1 below); components place parts by column span, not their own fractions. Text is flush left, ragged right: no centred or justified text. Sections open with a 1px hairline (`--rule`, `.section-rule`, or `.container-rule` on a `.container`), except About on home, where the GlyphBand above is the divider, and list rows are separated by hairlines between rows, never above and below every row. Each section has a numbered label (`SectionLabel`, Hanken Grotesk 600, 14px, uppercase): numbered per page from 01, never hand-typed; it shows "01 / Selected work" when the label adds information and the number alone (hidden from screen readers) when it would only repeat the heading. Hierarchy comes from scale: `--text-name` (the home name, 154–180 from 600px; below 600px the hero sets it so ISMAIL takes 75% of the content width, about 71–121), `--text-hero` (48–128), `--text-display` (page h1, 32–80), `--text-section` (h2, 32–48), labels 14. Lab is the only section with a colour field. Radius 0 on cards, frames, covers, figures and controls; PhoneFrame and DisplayFrame keep their hardware corners and colour swatches stay circles. No orange, no decorative grid lines, no marquee.

## Component specs
Detailed specs live in `.claude/rules/` and load when a matching file is opened. Before planning or changing a page or component, read the matching file:
- `home.md`: home hero, work cards, Lab, GlyphBand, MotionVideo.
- `case-study.md`: case study hero, chapters, scrolling steps, mobile rhythm.
- `frames.md`: PhoneFrame, BrowserFrame, phone rows, snap rows.
- `layout.md`: widths, header, footer, buttons, Back to top.
- `fun.md`: the Fun gallery, its index, piece addresses.
- `work-index.md`: All work, its rows and filter.
- `writing.md`: the writing index, topic pages, post layout, drafts, RSS, post OG cards.

## Workflow
- Plan before building any new page or component; run grilling on the plan, then wait for approval.
- Build one case study fully before templating the rest.
- Run `npm run build` and fix all errors and warnings before saying a step is done.
- One commit per finished step, imperative message.
