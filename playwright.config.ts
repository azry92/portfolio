import { readFileSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const pipeline = JSON.parse(readFileSync(new URL('./pipeline.json', import.meta.url), 'utf8'));
const remote = process.env.BASE_URL; // set by post-deploy.yml
const baseURL = remote || `http://127.0.0.1:${pipeline.port}`;
const bypass = process.env.VERCEL_BYPASS;

export default defineConfig({
	testDir: 'tests',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
	updateSnapshots: 'missing',
	expect: {
		toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled', caret: 'hide' },
	},
	use: {
		baseURL,
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
		extraHTTPHeaders: bypass ? { 'x-vercel-protection-bypass': bypass, 'x-vercel-set-bypass-cookie': 'true' } : undefined,
	},
	projects: [
		{ name: 'chromium', testDir: 'tests/e2e', use: { ...devices['Desktop Chrome'] } },
		{ name: 'firefox', testDir: 'tests/e2e', use: { ...devices['Desktop Firefox'] } },
		{ name: 'webkit', testDir: 'tests/e2e', use: { ...devices['Desktop Safari'] } },
		// Baselines are Linux renders from CI; a Mac run would never match, so it only runs in CI.
		{ name: 'visual', testDir: 'tests/visual', use: { ...devices['Desktop Chrome'] }, grep: process.env.CI ? undefined : /^$/ },
	],
	webServer: remote
		? undefined
		: { command: pipeline.preview, url: baseURL, reuseExistingServer: !process.env.CI, timeout: 120_000 },
});
