import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pipeline = JSON.parse(readFileSync(new URL('../../pipeline.json', import.meta.url), 'utf8'));

for (const route of pipeline.routes as string[]) {
	test(`a11y ${route}: no serious or critical WCAG 2.2 AA violations`, async ({ page }) => {
		await page.goto(route, { waitUntil: 'networkidle' });
		const { violations } = await new AxeBuilder({ page })
			.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
			.exclude(pipeline.e2e?.a11yExclude ?? [])
			.analyze();
		const blocking = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
		const report = blocking.map((v) => `${v.impact} ${v.id}: ${v.help} (${v.nodes.length} nodes)\n  ${v.nodes[0]?.target}`).join('\n');
		expect(blocking, report).toEqual([]);
	});

	test(`keyboard ${route}: focus is visible on the first focusable element`, async ({ page, browserName }) => {
		test.skip(browserName === 'webkit', 'WebKit skips links on Tab unless the OS setting is on');
		await page.goto(route);
		await page.keyboard.press('Tab');
		const outline = await page.evaluate(() => {
			const el = document.activeElement as HTMLElement | null;
			if (!el || el === document.body) return null;
			const s = getComputedStyle(el);
			return { outline: s.outlineStyle !== 'none' && s.outlineWidth !== '0px', shadow: s.boxShadow !== 'none' };
		});
		if (outline === null) test.skip(true, 'no focusable elements');
		expect(outline!.outline || outline!.shadow, 'focused element shows an outline or ring').toBe(true);
	});
}
