import { expect, test } from '@playwright/test';

test.describe('all work filter', () => {
	test('each button shows as many rows as its count, and says so', async ({ page }) => {
		await page.goto('/other-works');
		const rows = page.locator('[data-work-index] tbody tr:visible');
		const total = await rows.count();
		for (const button of await page.locator('[data-work-index] button').all()) {
			await button.click();
			await expect(button).toHaveAttribute('aria-pressed', 'true');
			await expect(page.locator('[data-work-index] button[aria-pressed="true"]')).toHaveCount(1);
			const count = Number(await button.locator('span').textContent());
			await expect(rows).toHaveCount(count);
			await expect(page.locator('[data-work-index] [role="status"]')).toHaveText(
				count === total ? `Showing all ${total} pieces` : `Showing ${count} of ${total} pieces`,
			);
		}
	});

	test('works by keyboard and keeps the filter in the address', async ({ page }) => {
		await page.goto('/other-works');
		const code = page.getByRole('button', { name: /^Code/ });
		await code.focus();
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL(/#code$/);
		await page.reload();
		await expect(code).toHaveAttribute('aria-pressed', 'true');
		await expect(page.getByRole('link', { name: 'AT Auto Shoppe' })).toBeVisible();
		await expect(page.getByRole('link', { name: 'Precious Wedding' })).toBeHidden();
	});
});

test.describe('all work without JavaScript', () => {
	test.use({ javaScriptEnabled: false });

	test('shows every row and no dead buttons', async ({ page }) => {
		await page.goto('/other-works');
		await expect(page.locator('[data-work-index] tbody tr:visible')).not.toHaveCount(0);
		await expect(page.locator('[data-work-index] tbody tr[hidden]')).toHaveCount(0);
		await expect(page.locator('[data-work-index] button').first()).toBeHidden();
	});
});
