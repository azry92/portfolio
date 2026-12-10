// One 1200×630 social preview per case study, other work and writing post. Case studies and
// other works are cropped from their cover; posts get a drawn card (og-card.ts).
import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from 'astro';
import { getCollection } from 'astro:content';
import { renderPostOg } from '../../lib/og-card';
import { coverPath, cropToOg } from '../../lib/og-crop';
import { getPosts } from '../../lib/writing';

export const getStaticPaths = (async () => {
	const works = [...(await getCollection('caseStudies')), ...(await getCollection('otherWorks'))];
	const posts = await getPosts();
	const slugs = [...works, ...posts].map((entry) => entry.id);
	const duplicate = slugs.find((slug, i) => slugs.indexOf(slug) !== i);
	if (duplicate) throw new Error(`og/${duplicate}.jpg: the slug is used in more than one collection`);

	return [
		...works.map((entry) => {
			if (!entry.filePath) throw new Error(`${entry.id}: the loader gave no file path`);
			return {
				params: { slug: entry.id },
				props: { kind: 'cover' as const, markdownPath: entry.filePath, focus: entry.data.og_focus },
			};
		}),
		...posts.map((post) => ({
			params: { slug: post.id },
			props: { kind: 'post' as const, title: post.data.title },
		})),
	];
}) satisfies GetStaticPaths;

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export const GET: APIRoute<Props> = async ({ props }) => {
	const image =
		props.kind === 'post'
			? await renderPostOg(props.title)
			: await cropToOg(await coverPath(props.markdownPath), props.focus);
	return new Response(image, { headers: { 'Content-Type': 'image/jpeg' } });
};
