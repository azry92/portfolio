// L2: checks the built output as a whole, without a browser.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const pipeline = JSON.parse(readFileSync(join(root, 'pipeline.json'), 'utf8'));
const dist = resolve(root, pipeline.distDir);
const skip = new Set(['node_modules', '.git', 'tests', 'coverage', 'playwright-report', 'test-results', '.lighthouseci', ...(pipeline.integration?.skipDirs ?? [])]);

function walk(dir: string, out: string[] = []): string[] {
	for (const name of readdirSync(dir)) {
		if (skip.has(name)) continue;
		const p = join(dir, name);
		if (statSync(p).isDirectory()) walk(p, out);
		else if (name.endsWith('.html')) out.push(p);
	}
	return out;
}

function resolves(fromFile: string, ref: string): boolean {
	const clean = decodeURI(ref.split(/[?#]/)[0]!);
	if (!clean) return true;
	const target = clean.startsWith('/') ? join(dist, clean) : resolve(dirname(fromFile), clean);
	return [target, join(target, 'index.html'), `${target}.html`].some((p) => existsSync(p) && (statSync(p).isFile() || existsSync(join(p, 'index.html'))));
}

const pages = existsSync(dist) ? walk(dist) : [];
const isExternal = (u: string) => /^(https?:|mailto:|tel:|data:|blob:|javascript:|#|\/\/)/i.test(u) || u.includes('${');

describe('built output', () => {
	it('exists and has pages', () => {
		expect(existsSync(dist), `${pipeline.distDir} missing — did the build run?`).toBe(true);
		expect(pages.length).toBeGreaterThan(0);
	});

	describe.each(pages.map((p) => [relative(dist, p), p]))('%s', (_name, file) => {
		const html = readFileSync(file, 'utf8');
		const isRedirect = /http-equiv=["']?refresh/i.test(html);

		it('declares lang, charset, viewport and a title', () => {
			if (isRedirect) return;
			expect(html).toMatch(/<html[^>]*\slang=["'][a-z-]+["']/i);
			expect(html).toMatch(/<meta[^>]+charset/i);
			expect(html).toMatch(/<meta[^>]+name=["']viewport["']/i);
			expect(html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim(), 'title').toBeTruthy();
		});

		it('has no duplicate ids', () => {
			const ids = [...html.matchAll(/\sid=["']([^"']+)["']/g)].map((m) => m[1]);
			const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
			expect(dupes).toEqual([]);
		});

		it('every local href/src points at a file in the build', () => {
			const refs = [...html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)].map((m) => m[1]!).filter((u) => !isExternal(u));
			const broken = refs.filter((r) => !resolves(file, r));
			expect(broken).toEqual([]);
		});

		it('every <img> has alt text (empty alt allowed for decoration)', () => {
			const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
			expect(imgs.filter((t) => !/\salt(?=[\s=/>])/.test(t))).toEqual([]);
		});
	});
});
