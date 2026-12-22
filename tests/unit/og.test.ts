import { describe, expect, it } from 'vitest';
import { OG_HEIGHT, OG_WIDTH, ogImageFor } from '../../src/lib/og';

describe('ogImageFor', () => {
	it('points at the /og crop with the 1.91:1 size and the alt text', () => {
		expect(ogImageFor('at-auto-shoppe', 'Storefront on a phone')).toEqual({
			src: '/og/at-auto-shoppe.jpg',
			width: 1200,
			height: 630,
			alt: 'Storefront on a phone',
		});
	});

	it('keeps the social card ratio at ~1.91:1', () => {
		expect(OG_WIDTH / OG_HEIGHT).toBeCloseTo(1.905, 2);
	});
});
