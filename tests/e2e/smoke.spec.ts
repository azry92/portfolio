import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const pipeline = JSON.parse(readFileSync(new URL('../../pipeline.json', import.meta.url), 'utf8'));
const ignore: RegExp[] = (pipeline.e2e?.ignoreConsole ?? []).map((s: string) => new RegExp(s));

for (const route of pipeline.routes as string[]) {
	test.describe(`smoke ${route}`, () => {
		test('loads with no errors, broken requests or console errors', async ({ page, baseURL }) => {
			const problems: string[] = [];
			const origin = new URL(baseURL!).origin;

			page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
			page.on('console', (m) => {
				if (m.type() === 'error' && !ignore.some((r) => r.test(m.text()))) problems.push(`console: ${m.text()}`);
			});
			page.on('response', (r) => {
				if (r.url().startsWith(origin) && r.status() >= 400) problems.push(`${r.status()} ${r.url()}`);
			});
			page.on('requestfailed', (r) => {
				if (r.url().startsWith(origin)) problems.push(`failed ${r.url()} (${r.failure()?.errorText})`);
			});

			const res = await page.goto(route, { waitUntil: 'networkidle' });
			expect(res?.status(), 'HTTP status').toBeLessThan(400);
			await expect(page).toHaveTitle(/\S/);
			await expect(page.locator('body')).toBeVisible();
			expect(problems, problems.join('\n')).toEqual([]);
		});

		test('every visible same-origin link resolves', async ({ page, request, baseURL }) => {
			await page.goto(route);
			const origin = new URL(baseURL!).origin;
			const hrefs = await page.locator('a[href]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
			const internal = [...new Set(hrefs.filter((h) => h.startsWith(origin)).map((h) => h.split('#')[0]!))];
			for (const href of internal) {
				const r = await request.get(href);
				expect.soft(r.status(), href).toBeLessThan(400);
			}
		});

		test('usable at mobile width', async ({ page }) => {
			await page.setViewportSize({ width: 360, height: 780 });
			await page.goto(route);
			const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
			expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(1);
		});
	});
}
