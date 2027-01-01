// The small text rules behind an All work row, kept free of astro:content so they can be tested.

/** The last year a piece ran: "2024–25" → 2025, "2 months, 2025" → 2025. */
export function latestYear(text: string): number {
	const range = text.match(/(\d{2})(\d{2})\s*–\s*(\d{2})(?!\d)/);
	if (range) return Number(range[1]! + range[3]!);
	const years = text.match(/\d{4}/g);
	if (!years) throw new Error(`No year in "${text}"`);
	return Math.max(...years.map(Number));
}

/** Newest first. Pieces from the same year keep the order they came in. */
export function newestFirst<T extends { year: string }>(rows: T[]): T[] {
	return [...rows].sort((a, b) => latestYear(b.year) - latestYear(a.year));
}

/** A platform without its bracketed detail: "Proton head unit (10.25″)" → "Proton head unit". */
export const mainPlatform = (platform: string) => platform.replace(/\s*\(.*\)$/, '');

/** A Lab frame label's platform: "AT Auto Shoppe · Shopify" → "Shopify". */
export const platformOf = (frameLabel: string) => frameLabel.split(' · ').at(-1)!;

export const buildTime = ({ amount, unit }: { amount: number; unit: string }) =>
	`Built in ${amount} ${unit}${amount === 1 ? '' : 's'}`;

export const withoutFullStop = (sentence: string) => sentence.replace(/\.$/, '');
