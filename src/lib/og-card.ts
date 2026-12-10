// A writing post's 1200×630 social preview, drawn at build: the accent red field, the IA
// glyph top left, the title in Sora 700 and the byline in Hanken Grotesk along the bottom, in the
// manner of public/og.png. Satori lays it out and turns the text into paths (so sharp,
// whose text renderer ignores web fonts, never draws text); sharp makes the JPEG.
// Satori takes static woff files, not variable woff2, hence @fontsource/sora and /hanken-grotesk.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { writing } from '../data/site';
import { OG_HEIGHT, OG_WIDTH } from './og';

const RED = '#b51c1c';
const CREAM = '#f0eee9';
const WHITE = '#ffffff';

const root = process.cwd();
const fontFile = (path: string) => readFile(join(root, 'node_modules', path));

// Read once per build, shared by every post.
let assets: Promise<{ sora: Buffer; body: Buffer; glyph: string }> | undefined;
const loadAssets = () =>
	(assets ??= (async () => {
		const [sora, body, svg] = await Promise.all([
			fontFile('@fontsource/sora/files/sora-latin-700-normal.woff'),
			fontFile('@fontsource/hanken-grotesk/files/hanken-grotesk-latin-400-normal.woff'),
			readFile(join(root, 'portfolio-content/brand/glyph-ia.svg'), 'utf8'),
		]);
		const cream = svg.replaceAll('fill="black"', `fill="${CREAM}"`);
		return { sora, body, glyph: `data:image/svg+xml;base64,${Buffer.from(cream).toString('base64')}` };
	})());

type Node = { type: string; props: Record<string, unknown> & { style?: Record<string, unknown> } };
const el = (type: string, style: Record<string, unknown>, children?: unknown, props: Record<string, unknown> = {}): Node => ({
	type,
	props: { ...props, style, children },
});

/** The post's card as a JPEG. Titles longer than three lines end in an ellipsis. */
export async function renderPostOg(title: string): Promise<Uint8Array<ArrayBuffer>> {
	const { sora, body, glyph } = await loadAssets();
	const card = el(
		'div',
		{
			display: 'flex',
			width: OG_WIDTH,
			height: OG_HEIGHT,
			padding: '96px 100px 72px',
			backgroundColor: RED,
		},
		[
			el('img', { width: 82, height: 70 }, undefined, { src: glyph, width: 82, height: 70 }),
			// Anchored to the bottom edge: in a space-between column Satori measures a
			// wrapped title one line short and pushes the byline off the card.
			el('div', { position: 'absolute', left: 100, right: 100, bottom: 72, display: 'flex', flexDirection: 'column', gap: 28 }, [
				el(
					'div',
					{
						display: 'block',
						color: WHITE,
						fontFamily: 'Sora',
						fontWeight: 700,
						fontSize: 64,
						lineHeight: 1.15,
						letterSpacing: '-0.01em',
						maxWidth: 1000,
						lineClamp: 3,
					},
					title,
				),
				el('div', { color: WHITE, fontFamily: 'Hanken Grotesk', fontWeight: 400, fontSize: 32 }, writing.byline),
			]),
		],
	);

	const svg = await satori(card as Parameters<typeof satori>[0], {
		width: OG_WIDTH,
		height: OG_HEIGHT,
		fonts: [
			{ name: 'Sora', data: sora, weight: 700, style: 'normal' },
			{ name: 'Hanken Grotesk', data: body, weight: 400, style: 'normal' },
		],
	});
	const buffer = await sharp(Buffer.from(svg)).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
	return new Uint8Array(buffer);
}
