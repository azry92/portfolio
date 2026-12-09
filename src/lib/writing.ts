// The one place writing posts are read. Pages, the topic routes, RSS, the OG images and
// (through the pages) the sitemap all go through getPosts(), so a draft never reaches a
// production build.
import { getCollection, type CollectionEntry } from 'astro:content';
import type { WritingKind, WritingTopic } from '../data/site';

export type Post = CollectionEntry<'writing'>;

/** Drafts show in `astro dev` and in a build run with SHOW_DRAFTS=1 (a local preview); never otherwise. */
export const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === '1';

/** Every visible post, newest first. */
export async function getPosts(): Promise<Post[]> {
	const posts = await getCollection('writing', (entry) => showDrafts || !entry.data.draft);
	return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** "Interface" → "interface", the topic page's address. */
export const topicSlug = (topic: WritingTopic) => topic.toLowerCase();

export const topicHref = (topic: WritingTopic) => `/writing/topic/${topicSlug(topic)}`;

export const postHref = (post: Post) => `/writing/${post.id}`;

/** "essay" → "Essay". */
export const kindLabel = (kind: WritingKind) => kind.charAt(0).toUpperCase() + kind.slice(1);

/** "9 December 2026", fixed to Malaysia's time zone so the build machine's zone can't shift a date. */
export const formatDate = (date: Date) =>
	date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' });

/** The `datetime` attribute: "2026-12-09". */
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

const WORDS_PER_MINUTE = 220;

/**
 * Minutes to read the Markdown body: fenced code blocks and footnote markers ([^1]) don't
 * count, 220 words a minute, rounded up, never less than 1.
 */
export function readingTime(body = ''): number {
	const prose = body
		.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, ' ')
		.replace(/\[\^[^\]\s]+\]:?/g, ' ');
	const words = prose.match(/\S+/g)?.length ?? 0;
	return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
