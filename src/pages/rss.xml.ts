// The writing feed. The author goes in dc:creator so no email address is published.
import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { site, writing } from '../data/site';
import { getPosts, postHref } from '../lib/writing';

export const GET: APIRoute = async (context) => {
	const posts = await getPosts();
	return rss({
		title: `${writing.title} | ${site.name}`,
		description: writing.description,
		site: context.site!,
		xmlns: { dc: 'http://purl.org/dc/elements/1.1/' },
		customData: '<language>en-gb</language>',
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.dek,
			pubDate: post.data.date,
			link: postHref(post),
			customData: `<dc:creator>${site.name}</dc:creator>`,
		})),
	});
};
