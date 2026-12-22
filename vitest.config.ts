import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

const pipeline = JSON.parse(readFileSync(new URL('./pipeline.json', import.meta.url), 'utf8'));

export default defineConfig({
	test: {
		projects: [
			{
				test: {
					name: 'unit',
					include: ['tests/unit/**/*.test.{ts,js}', 'src/**/*.test.ts'],
					environment: 'happy-dom',
				},
			},
			{
				test: {
					name: 'integration',
					include: ['tests/integration/**/*.test.{ts,js}'],
					environment: 'node',
					testTimeout: 30_000,
				},
			},
		],
		coverage: {
			provider: 'v8',
			include: pipeline.coverage.include,
			reporter: ['text', 'json-summary', 'html'],
			reportsDirectory: 'coverage',
			// The floor is enforced by scripts/pipeline/coverage.mjs so it can ratchet.
		},
	},
});
