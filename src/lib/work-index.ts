// The rows of /other-works (All work): every case study, Lab build and other work, newest
// first. Each row reads the piece's own content; nothing about a piece is typed here.
import { getCollection } from 'astro:content';
import type { WorkFit } from '../data/site';
import { buildTime, latestYear, mainPlatform, newestFirst, platformOf, withoutFullStop } from './work-row';

export interface WorkRow {
	title: string;
	href: string;
	fit: WorkFit[];
	made: string;
	platform: string;
	year: string;
	evidence?: string;
}

export async function getWorkRows(): Promise<WorkRow[]> {
	const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;
	const caseStudies = (await getCollection('caseStudies')).sort(byOrder);
	const lab = (await getCollection('lab')).sort(byOrder);
	const otherWorks = (await getCollection('otherWorks')).sort(byOrder);

	return newestFirst([
		...caseStudies.map(({ id, data }) => ({
			title: data.title,
			href: `/work/${id}`,
			fit: data.index.fit,
			made: data.index.made,
			platform: mainPlatform(data.platform),
			year: data.year,
			evidence: data.index.evidence ?? (data.glance && withoutFullStop(data.glance.outcome)),
		})),
		...lab.map(({ data }) => ({
			title: data.title,
			href: data.link.href,
			fit: data.index.fit,
			made: data.index.made,
			platform: platformOf(data.frame_label),
			year: data.year,
			evidence: data.index.evidence ?? buildTime(data.duration),
		})),
		...otherWorks.map(({ id, data }) => ({
			title: data.title,
			href: `/other-works/${id}`,
			fit: data.index.fit,
			made: data.index.made,
			platform: mainPlatform(data.platform),
			year: String(latestYear(data.timeline)),
			evidence: data.index.evidence,
		})),
	]);
}
