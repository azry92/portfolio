// Text-matrix marks: a post's mark (ink on cream, one red line) sampled into a 28-column grid
// and redrawn as the post title's characters, each sized by how dark its cell is. Build-time
// only: called from TextMatrix.astro during static render, memoised per mark and title.
// The SVG carries no colours; TextMatrix.astro fills it from the tokens.
import { stat } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import sharp from 'sharp';

export const MATRIX_COLS = 28;
/** One cell in SVG user units. */
const CELL = 10;
/** Subpixels sampled per cell side. */
const SUB = 4;
/** Cells lighter than this (0 black, 1 white, after normalise) stay empty. */
const EMPTY_ABOVE = 0.82;
/** Red cells never drop below this step, so the line reads as a line. */
const RED_MIN_STEP = 3;
/** A cell is red when at least this many of its SUB×SUB subpixels are red. */
const RED_MIN_SUBPIXELS = 2;
/** Fail the build past this, per mark. */
const MAX_GZIP_BYTES = 6 * 1024;

export interface Matrix {
	svg: string;
	width: number;
	height: number;
	cols: number;
	rows: number;
	gzipBytes: number;
}

/** Luminance step 0–4 for a cell's mean luminance (0 black, 1 white). */
function sizeStep(luminance: number): number {
	if (luminance > EMPTY_ABOVE) return 0;
	const darkness = (EMPTY_ABOVE - luminance) / EMPTY_ABOVE;
	return Math.min(4, 1 + Math.floor(darkness * 4));
}

const isRed = (r: number, g: number, b: number) => r > 110 && r - Math.max(g, b) > 60;

const cache = new Map<string, Promise<Matrix>>();

export async function renderMatrix(markPath: string, title: string, label = markPath): Promise<Matrix> {
	const { mtimeMs } = await stat(markPath);
	const key = `${markPath}|${mtimeMs}|${title}`;
	let matrix = cache.get(key);
	if (!matrix) {
		matrix = buildMatrix(markPath, title, label);
		cache.set(key, matrix);
	}
	return matrix;
}

async function buildMatrix(markPath: string, title: string, label: string): Promise<Matrix> {
	const meta = await sharp(markPath).rotate().metadata();
	const portrait = (meta.orientation ?? 1) >= 5;
	const w = portrait ? meta.height : meta.width;
	const h = portrait ? meta.width : meta.height;
	const cols = MATRIX_COLS;
	const rows = Math.max(1, Math.round((cols * h) / w));

	// Sample both raw (for red) and normalised greyscale (for darkness), so pale grey and cream
	// paper read the same and normalise can't shift the red test.
	const size = { width: cols * SUB, height: rows * SUB, fit: 'fill' as const, kernel: 'cubic' as const };
	const flat = sharp(markPath).rotate().flatten({ background: '#ffffff' }).resize(size).removeAlpha();
	const [rgb, grey] = await Promise.all([
		flat.clone().raw().toBuffer(),
		flat.clone().normalise().greyscale().raw().toBuffer(),
	]);

	const glyphs = [...title.toUpperCase()].filter((char) => /[\p{L}\p{N}]/u.test(char));
	if (!glyphs.length) throw new Error(`${label}: the title has no letters or digits for the matrix`);

	// Texts grouped by row and class: one <text> per row per size step, x positions as a list.
	const lines: string[] = [];
	let next = 0;
	for (let row = 0; row < rows; row++) {
		const groups = new Map<string, { xs: number[]; chars: string[] }>();
		for (let col = 0; col < cols; col++) {
			let lum = 0;
			let red = 0;
			for (let sy = 0; sy < SUB; sy++) {
				for (let sx = 0; sx < SUB; sx++) {
					const i = (row * SUB + sy) * cols * SUB + col * SUB + sx;
					lum += grey[i] / 255;
					if (isRed(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2])) red++;
				}
			}
			const isRedCell = red >= RED_MIN_SUBPIXELS;
			let step = sizeStep(lum / (SUB * SUB));
			if (isRedCell) step = Math.max(step, RED_MIN_STEP);
			if (step === 0) continue;

			const cls = isRedCell ? `r s${step}` : `s${step}`;
			const group = groups.get(cls) ?? { xs: [], chars: [] };
			group.xs.push(col * CELL + CELL / 2);
			group.chars.push(glyphs[next++ % glyphs.length]);
			groups.set(cls, group);
		}
		const y = row * CELL + CELL / 2;
		for (const [cls, { xs, chars }] of groups) {
			lines.push(`<text class="${cls}" y="${y}" x="${xs.join(' ')}">${chars.join('')}</text>`);
		}
	}
	if (next === 0) throw new Error(`${label}: the mark is blank; no cell is dark enough to draw`);

	const width = cols * CELL;
	const height = rows * CELL;
	const svg =
		`<svg class="text-matrix" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" ` +
		`aria-hidden="true" focusable="false" data-cell="${CELL}">${lines.join('')}</svg>`;
	const gzipBytes = gzipSync(svg).length;
	if (gzipBytes > MAX_GZIP_BYTES) {
		throw new Error(`${label}: text-matrix is ${gzipBytes} B gzipped, over ${MAX_GZIP_BYTES} B`);
	}
	console.log(`[text-matrix] ${label}: ${cols}×${rows}, ${next} glyphs, ${svg.length} B, ${gzipBytes} B gzipped`);
	return { svg, width, height, cols, rows, gzipBytes };
}
