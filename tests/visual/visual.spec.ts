import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const pipeline = JSON.parse(readFileSync(new URL('../../pipeline.json', import.meta.url), 'utf8'));
const widths: number[] = pipeline.visual?.widths ?? [360, 768, 1440];
const mask: string[] = pipeline.visual?.mask ?? [];

for (const route of pipeline.routes as string[]) {
	for (const width of widths) {
		test(`visual ${route} @${width}`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.emulateMedia({ reducedMotion: 'reduce' });
			await page.goto(route, { waitUntil: 'networkidle' });
			await page.evaluate(() => document.fonts.ready);
			const name = `${route.replace(/\W+/g, '_').replace(/^_|_$/g, '') || 'home'}-${width}.png`;
			await expect(page).toHaveScreenshot(name, {
				fullPage: true,
				mask: mask.map((s) => page.locator(s)),
			});
		});
	}
}
