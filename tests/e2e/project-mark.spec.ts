import { expect, test } from '@playwright/test';

const marks = [
	['at-auto-shoppe', /wheel .* Ford Ranger Next Gen 2022/],
	['planetstewards', /Earth .* human interventions/],
	['precious-wedding', /speech bubble .* Chat with us/],
] as const;

for (const [slug, alt] of marks) {
	test(`${slug} has one mark, whose alt text names the drawing and its words`, async ({ page }) => {
		await page.goto(`/work/${slug}`);
		await expect(page.locator('.hero .project-mark')).toHaveCount(1);
		await expect(page.locator('.hero .project-mark').getByRole('img', { name: alt })).toBeVisible();
	});
}
