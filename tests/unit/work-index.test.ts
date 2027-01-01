import { describe, expect, it } from 'vitest';
import { matches, statusText } from '../../src/lib/work-filter';
import { buildTime, latestYear, mainPlatform, newestFirst, platformOf } from '../../src/lib/work-row';

describe('work rows', () => {
	it('reads the last year a piece ran', () => {
		expect(latestYear('2026')).toBe(2026);
		expect(latestYear('2024–25')).toBe(2025);
		expect(latestYear('2 months, 2025')).toBe(2025);
		expect(latestYear('Apr 2024 – Jul 2025')).toBe(2025);
		expect(() => latestYear('soon')).toThrow('No year');
	});

	it('sorts newest first and keeps the given order within a year', () => {
		const rows = [
			{ id: 'a', year: '2024' },
			{ id: 'b', year: '2024–25' },
			{ id: 'c', year: '2025' },
			{ id: 'd', year: '2026' },
		];
		expect(newestFirst(rows).map((row) => row.id)).toEqual(['d', 'b', 'c', 'a']);
	});

	it('shortens platforms and writes build times', () => {
		expect(mainPlatform('Proton head unit (10.25", 1920×720)')).toBe('Proton head unit');
		expect(platformOf('AT Auto Shoppe · Shopify')).toBe('Shopify');
		expect(buildTime({ amount: 1, unit: 'week' })).toBe('Built in 1 week');
		expect(buildTime({ amount: 2, unit: 'week' })).toBe('Built in 2 weeks');
	});
});

describe('work filter', () => {
	it('matches whole skills, and everything when none is chosen', () => {
		expect(matches('interface code', 'code')).toBe(true);
		expect(matches('interface', 'code')).toBe(false);
		expect(matches('interface', '')).toBe(true);
	});

	it('says how many pieces show', () => {
		expect(statusText(5, 9)).toBe('Showing 5 of 9 pieces');
		expect(statusText(9, 9)).toBe('Showing all 9 pieces');
	});
});
