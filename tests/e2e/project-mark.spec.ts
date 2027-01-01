import { expect, test } from '@playwright/test';

const marks = [
	['at-auto-shoppe', /wheel/, 'Ford Ranger Next Gen 2022'],
	['planetstewards', /Earth/, 'human interventions'],
	['precious-wedding', /speech bubble/, 'Chat with us'],
] as const;

for (const [slug, drawing, words] of marks) {
	test(`${slug} has one mark with alt text, and a caption naming its words`, async ({ page }) => {
		await page.goto(`/work/${slug}`);
		const mark = page.locator('.hero .project-mark');
		await expect(mark).toHaveCount(1);
		await expect(mark.getByRole('img', { name: drawing })).toBeVisible();
		await expect(mark.locator('figcaption')).toContainText(words);
	});
}
