import type { ImageOutputFormat } from 'astro';

/**
 * Formats for every <Picture>: an AVIF <source>, and WebP for the <img>'s own srcset, which
 * every browser without AVIF reads. Without `fallbackFormat` Astro falls back to PNG for PNG
 * and AVIF sources and to JPG for JPG ones, at every width: files no current browser fetches,
 * which made up most of the build. Spread it: `<Picture {...pictureFormats} ... />`.
 */
export const pictureFormats: { formats: ImageOutputFormat[]; fallbackFormat: ImageOutputFormat } = {
	formats: ['avif'],
	fallbackFormat: 'webp',
};
