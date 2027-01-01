// Content loads straight from portfolio-content/, the source of truth for copy.
// Each project is a folder with index.md and its images; the folder name is the slug.
import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { workFits, writingKinds, writingTopics } from './data/site';

const projectLoader = (base: string) =>
	glob({
		base,
		pattern: '*/index.md',
		generateId: ({ entry }) => entry.split('/')[0],
	});

// A piece's row on /other-works (All work). Title, platform and year come from its own fields.
const indexRow = z.object({
	/** The filters the piece shows under, from the fixed list in site.ts. */
	fit: z.array(z.enum(workFits)).min(1),
	/** What I made, in a few words. */
	made: z.string().min(1),
	/** One result. Left out where the case study outcome or the build time already says it. */
	evidence: z.string().min(1).optional(),
});

// Fields every case study and other work shares.
const workBase = ({ image }: SchemaContext) =>
	z.object({
		title: z.string(),
		summary: z.string(),
		team: z.string(),
		timeline: z.string(),
		platform: z.string(),
		tools: z.array(z.string()),
		live_url: z.url().optional(),
		index: indexRow,
		order: z.number().int(),
		cover: image(),
		cover_alt: z.string().min(1),
		/** Where the 1200×630 social preview crop centres on the cover, as fractions of its width and height. */
		og_focus: z
			.object({
				x: z.number().min(0).max(1).default(0.5),
				y: z.number().min(0).max(1).default(0.5),
			})
			.default({ x: 0.5, y: 0.5 }),
		/** The card crop's horizontal position (CSS object-position x): "0%" keeps the left edge, "50%" the centre. The top is never cropped. */
		cover_focus: z
			.string()
			.regex(/^(100|[1-9]?\d)%$/)
			.default('0%'),
		/** Replaces the hero screenshot (or `cover`) as the card's source image; needs `card_cover_alt`. */
		card_cover: image().optional(),
		card_cover_alt: z.string().min(1).optional(),
	});

// A card_cover needs its alt text. Applied after .extend, since zod 4 won't extend a refined object.
const cardCoverHasAlt = (data: { card_cover?: unknown; card_cover_alt?: string }) =>
	!data.card_cover || !!data.card_cover_alt;
const cardCoverAltIssue = { message: 'card_cover needs card_cover_alt', path: ['card_cover_alt'] };

const caseStudies = defineCollection({
	loader: projectLoader('./portfolio-content/case-studies'),
	schema: (context) =>
		workBase(context).extend({
			role: z.string(),
			/** One line under the h1 on the case study page; not a heading. The home card and meta description don't use it. */
			subtitle: z.string().min(1).optional(),
			/** Who the work was for, when that isn't the project itself. */
			client: z.string().optional(),
			/** Brand colour for the hero, stage band and pager. The site palette is used without it. */
			accent: z
				.string()
				.regex(/^#[0-9a-f]{6}$/i)
				.optional(),
			/** One line each, shown under the title for a reader skimming to the outcome. */
			glance: z
				.object({
					problem: z.string().min(1),
					did: z.string().min(1),
					/** The outcome's leading number, set large on the home card ("1,200+"). */
					figure: z.string().min(1).optional(),
					outcome: z.string().min(1),
				})
				.refine((glance) => !glance.figure || glance.outcome.startsWith(glance.figure), {
					message: 'glance.outcome must start with glance.figure',
					path: ['figure'],
				})
				.optional(),
			/** The year or years on the home card's spec plate ("2026", "2024–25"). */
			year: z.string().min(1),
			/** The case study hero's device frame and screenshot. A browser hero is also the home card cover; a phone hero is not (the card uses `cover`). */
			hero: z
				.object({
					frame: z.enum(['browser', 'phone']),
					image: context.image(),
					alt: z.string().min(1),
				})
				.optional(),
			/** One drawing beside the title, in black with one red line, redrawn in the letters of `text` (src/lib/text-matrix.ts). `source` is its caption: what it shows and where the words come from. */
			mark: z
				.object({
					image: z.string().regex(/^\.\/.+\.svg$/, 'mark.image must be an SVG path that starts with ./'),
					text: z.string().min(1),
					alt: z.string().min(1),
					source: z.string().min(1),
				})
				.optional(),
			/** A real quote, used with the speaker's permission. Nothing shows without one; never fill it with a placeholder. */
			quote: z
				.object({
					text: z.string().min(1),
					name: z.string().min(1),
					role: z.string().min(1),
					/** How they worked with me ("Sales lead on the project"). */
					relationship: z.string().min(1),
					linkedin: z.string().regex(/^https:\/\/([a-z]+\.)?linkedin\.com\//),
				})
				.optional(),
			})
			.refine(cardCoverHasAlt, cardCoverAltIssue),
});

const otherWorks = defineCollection({
	loader: projectLoader('./portfolio-content/other-works'),
	schema: (context) =>
		workBase(context).extend({
			role: z.string().optional(),
			project: z.string().optional(),
			client: z.string().optional(),
			type: z.string().optional(),
			})
			.refine(cardCoverHasAlt, cardCoverAltIssue),
});

// A Fun piece's address: "./images/saloma.avif" → "saloma".
const funHash = (path: string) => path.replace(/^.*\//, '').replace(/\.[^.]+$/, '');

// The Fun page: its own copy and one list of artwork, shown as a gallery, in the frontmatter of fun/index.md.
const fun = defineCollection({
	loader: glob({ base: './portfolio-content/fun', pattern: 'index.md' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			/** The meta description. */
			summary: z.string(),
			/** The paragraph under the h1. */
			intro: z.string(),
			items: z
				.array(
					// The hash is read from the raw frontmatter path before image() turns it into
					// metadata: the built file name carries a content hash, so it can't be the address.
					z.preprocess(
						(item) =>
							item && typeof item === 'object' && 'image' in item && typeof item.image === 'string'
								? { ...item, hash: funHash(item.image) }
								: item,
						z.object({
							image: image(),
							/** The piece's address on /fun: its image file name without the extension ("saloma"). */
							hash: z.string().regex(/^[\w-]+$/),
							title: z.string(),
							/** Where the piece comes from, e.g. "Concept · Baskbear". */
							group: z.string(),
							/** Shown after the group, e.g. "Personal, 2024". */
							year: z.number().int().optional(),
							alt: z.string().min(1),
						}),
					),
				)
				.min(1)
				.superRefine((items, ctx) => {
					const seen = new Map<string, string>();
					items.forEach((item, i) => {
						const first = seen.get(item.hash);
						if (first) {
							ctx.addIssue({
								code: 'custom',
								path: [i, 'image'],
								message: `"${item.title}" and "${first}" share the address #${item.hash}; rename one image file.`,
							});
						} else seen.set(item.hash, item.title);
					});
				}),
		}),
});

// The Lab section on home: one folder per build clip, with its index.md and poster.
// The clip itself is served as is from public/videos/; LabSection checks it exists.
const lab = defineCollection({
	loader: projectLoader('./portfolio-content/lab'),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			/** The card's one line: what it is, and where the time went. */
			line: z.string().min(1),
			/** The build time. The unit is singular; the card adds the plural ("2 weeks"). */
			duration: z.object({ amount: z.number().positive(), unit: z.enum(['day', 'week', 'month']) }),
			tools: z.array(z.string()).min(1),
			year: z.string().min(1),
			index: indexRow,
			/** A file name in public/videos/. */
			video: z.string().regex(/^[\w-]+\.mp4$/),
			/** Short text in the frame's top bar: site · platform. */
			frame_label: z.string().min(1),
			/** The clip's own display size; the frame and the poster crop take its ratio. */
			video_size: z.object({ width: z.number().positive(), height: z.number().positive() }),
			/** The video's accessible name: what the clip shows. */
			video_label: z.string().min(1),
			/** A still at least as wide as the clip; cropped from the top to the clip's ratio. */
			poster: image(),
			link: z.object({
				href: z.string().refine((href) => href.startsWith('/') || href.startsWith('https://')),
				label: z.string().min(1),
			}),
			order: z.number().int(),
		}),
});

// The About section on home: the bio is the Markdown body, the lists come from the frontmatter.
const about = defineCollection({
	loader: glob({ base: './portfolio-content/about', pattern: 'index.md' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			summary: z.string(),
			/** Not shown on home. */
			headline: z.string().optional(),
			headshot: image(),
			headshot_alt: z.string().min(1),
			/** Not shown on home. */
			skills: z.array(z.string()).optional(),
			/** Not shown on home. */
			tools: z.array(z.string()).optional(),
			/** Newest first. */
			experience: z
				.array(
					z.object({
						role: z.string(),
						org: z.string(),
						dates: z.string(),
						line: z.string().optional(),
						/** The case study for this role; the company name links to it. */
						href: z.string().startsWith('/').optional(),
					}),
				)
				.min(1),
			/** Newest first. */
			education: z
				.array(
					z.object({
						qualification: z.string().min(1),
						institution: z.string().min(1),
						/** With "(did not complete)" where it applies. */
						years: z.string().min(1),
					}),
				)
				.min(1),
			/** One row of years, e.g. "2024 – present". Show and venue names are not listed. */
			exhibitions: z.object({ years: z.string().min(1) }).optional(),
		}),
});

// Writing: one folder per post, the Markdown body is the post. Read through src/lib/writing.ts,
// which drops drafts from production; never call getCollection('writing') directly.
const writing = defineCollection({
	loader: projectLoader('./portfolio-content/writing'),
	schema: ({ image }) =>
		z
			.object({
				title: z.string().min(1),
				/** One line under the h1, in the rows and the meta description. */
				dek: z.string().min(1),
				date: z.coerce.date(),
				updated: z.coerce.date().optional(),
				/** Newest first; shown after the body. */
				changelog: z.array(z.object({ date: z.coerce.date(), line: z.string().min(1) })).optional(),
				kind: z.enum(writingKinds),
				/** From the fixed list in site.ts. AI is never a topic. */
				topics: z.array(z.enum(writingTopics)).min(1),
				/** Ink on cream, one red line; rendered as a text-matrix (src/lib/text-matrix.ts), never as the image. Needs `mark_alt`. */
				mark: image().optional(),
				mark_alt: z.string().min(1).optional(),
				/** Hides the post from the built site only; the repo is public. */
				draft: z.boolean().default(false),
			})
			.refine((data) => !data.mark || !!data.mark_alt, { message: 'mark needs mark_alt', path: ['mark_alt'] }),
});

export const collections = { caseStudies, otherWorks, fun, lab, about, writing };
