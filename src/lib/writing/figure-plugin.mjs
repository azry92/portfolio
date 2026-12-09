// Writing posts: a paragraph holding only an image with a title becomes a figure, the title
// its caption. `![A grid of cards](./grid.png "The grid at 900px")` →
// <figure><img alt="A grid of cards"><figcaption>The grid at 900px</figcaption></figure>.
// Images without a title, or sharing a paragraph with text, stay as they are.
// A Sätteri hast plugin (Astro 7's Markdown processor). Case studies use their own parser
// (src/lib/case-study/parse.ts), so this doesn't reach them.

/** @import { Element, ElementContent } from 'hast' */

/** @param {ElementContent} node */
const isBlank = (node) => node.type === 'text' && node.value.trim() === '';

export const figurePlugin = {
	name: 'writing-figure',
	element: {
		filter: ['p'],
		/** @param {Readonly<Element>} node */
		visit(node) {
			const content = node.children.filter((child) => !isBlank(child));
			const [img] = content;
			if (content.length !== 1 || img.type !== 'element' || img.tagName !== 'img') return;
			const title = img.properties.title;
			if (typeof title !== 'string' || title.trim() === '') return;

			const { title: _title, ...properties } = img.properties;
			/** @type {Element} */
			const figure = {
				type: 'element',
				tagName: 'figure',
				properties: {},
				children: [
					{ ...img, properties },
					{ type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: title }] },
				],
			};
			return figure;
		},
	},
};
