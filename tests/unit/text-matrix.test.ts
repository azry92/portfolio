// @vitest-environment node
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderMatrix } from '../../src/lib/text-matrix';

const draw = async (shapes: string) => {
	const path = join(await mkdtemp(join(tmpdir(), 'mark-')), 'mark.svg');
	await writeFile(path, `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="140"><path fill="#fff" d="M0 0h280v140H0z"/>${shapes}</svg>`);
	return path;
};

describe('text matrix', () => {
	it('fills dark cells with the letters of the text, in order, and marks red ones', async () => {
		const path = await draw('<path d="M0 0h140v10H0z"/><path fill="#c1121f" d="M0 70h140v10H0z"/>');
		const { svg, cols, rows } = await renderMatrix(path, 'Chat with us');
		expect([cols, rows]).toEqual([28, 14]);
		expect(svg.replace(/<[^>]+>/g, '')).toMatch(/^CHATWITHUSCHAT/);
		expect(svg).toMatch(/class="r s[34]"/);
	});

	it('stops on a blank mark and on a text with no letters', async () => {
		await expect(renderMatrix(await draw(''), 'Chat')).rejects.toThrow('blank');
		await expect(renderMatrix(await draw('<path d="M0 0h140v140H0z"/>'), '4×4'.replace(/\d/g, ''))).rejects.toThrow('no letters');
	});
});
