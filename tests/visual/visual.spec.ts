import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const pipeline = JSON.parse(readFileSync(new URL('../../pipeline.json', import.meta.url), 'utf8'));
const widths: number[] = pipeline.visual?.widths ?? [360, 768, 1440];
const mask: string[] = pipeline.visual?.mask ?? [];
// Pages that open on a random piece need a fixed address, or no two runs match.
const hash: Record<string, string> = pipeline.visual?.hash ?? {};

for (const route of pipeline.routes as string[]) {
	for (const width of widths) {
		test(`visual ${route} @${width}`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.emulateMedia({ reducedMotion: 'reduce' });
			await page.goto(route + (hash[route] ?? ''), { waitUntil: 'networkidle' });
			await page.evaluate(() => document.fonts.ready);
			// A full-page capture does not wait for lazy images, so load them all first.
			await page.evaluate(async () => {
				const images = [...document.images];
				for (const image of images) image.loading = 'eager';
				await Promise.all(images.map((image) => image.decode().catch(() => undefined)));
			});
			// The Fun wall is sized from the window height, which shifts during a full-page capture.
			await page.evaluate(() => {
				const stage = document.querySelector<HTMLElement>('.gallery__stage');
				stage?.closest<HTMLElement>('.gallery')?.style.setProperty('--stage', `${stage.offsetHeight}px`);
			});
			const name = `${route.replace(/\W+/g, '_').replace(/^_|_$/g, '') || 'home'}-${width}.png`;
			await expect(page).toHaveScreenshot(name, {
				fullPage: true,
				mask: mask.map((s) => page.locator(s)),
			});
		});
	}
}
