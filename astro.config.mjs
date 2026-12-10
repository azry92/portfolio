// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { projectImages } from './src/lib/case-study/images-plugin.mjs';
import { caseStudyVideos } from './src/lib/case-study/videos-plugin.mjs';
import { figurePlugin } from './src/lib/writing/figure-plugin.mjs';

// Self-hosted: the woff2 files come from the installed @fontsource-variable
// packages (latin subset). One variable file per family covers every weight we use.
const fallbacks = ['system-ui', 'sans-serif'];

// https://astro.build/config
export default defineConfig({
	site: 'https://ismailazry.com',
	vite: {
		plugins: [projectImages(), caseStudyVideos()],
	},
	integrations: [sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/404') })],
	// Writing posts only: case studies render through their own parser.
	markdown: {
		// The high-contrast variant: plain github-light colours some tokens orange (#e36209, 3.5:1).
		shikiConfig: { theme: 'github-light-high-contrast' },
		processor: satteri({ hastPlugins: [figurePlugin] }),
	},
	fonts: [
		{
			name: 'Sora',
			cssVariable: '--font-sora',
			provider: fontProviders.local(),
			options: {
				variants: [
					{
						src: ['@fontsource-variable/sora/files/sora-latin-wght-normal.woff2'],
						weight: '300 700',
						style: 'normal',
					},
				],
			},
			fallbacks,
			display: 'swap',
		},
		{
			name: 'Hanken Grotesk',
			cssVariable: '--font-hanken-grotesk',
			provider: fontProviders.local(),
			options: {
				variants: [
					{
						src: ['@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2'],
						weight: '400 600',
						style: 'normal',
					},
					{
						// Blockquotes in writing posts; not preloaded.
						src: ['@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-italic.woff2'],
						weight: '400 600',
						style: 'italic',
					},
				],
			},
			fallbacks,
			display: 'swap',
		},
	],
});
