---
title: "A sample post that uses every element"
dek: "A draft that exercises the writing layout: headings, a figure, a footnote, code, a list, a quote and a changelog."
date: 2026-12-09
updated: 2026-12-10
changelog:
  - date: 2026-12-10
    line: "Added the code block and the quote."
  - date: 2026-12-09
    line: "First draft."
kind: note
topics: [Interface, Systems]
mark: ./mark.jpg
mark_alt: "Charcoal figure arching backwards, a red line running into its head and around its waist"
draft: true
---

This post is a fixture, not an essay. It stays a draft, so it never reaches the live site, its feed or its sitemap. It exists to check that every element a real post might use renders well on the page: running text at the reading size, numbered section headings, a captioned figure, a footnote and its way back,[^grid] a code block, a list and a quote.

## Why the page is built on the grid

The post sits on the same twelve columns as every other page. From 1200px the contents take the first three columns, the text the middle six and the facts the last three. Below that, everything stacks in reading order: the title, the facts, the contents, then the text.

Keeping the text to about 62 characters a line matters more than filling the width. Long lines make the eye work harder to find the start of the next one, so the column stops well short of the frame.

![The twelve-column grid with the contents in columns 1 to 3, the text in 4 to 9 and the facts in 10 to 12](./grid.png "The post layout from 1200px: contents, text and facts on the twelve columns.")

## What each element is for

Each element earns its place by doing one job:

- **Headings** split the post into sections and feed the numbered contents.
- **Figures** carry a caption from the image title, so the caption is written once.
- **Footnotes** hold asides that would break the flow of a sentence.
- **Code** shows the exact thing, not a description of it.

> A quote sits in italic with a hairline on its left, so it reads as someone else's voice without a box around it.

## How the reading time is worked out

The reading time counts the words in the body, leaves out code blocks and footnote markers, and divides by a steady reading pace. It always rounds up, so a short note never says zero minutes.

```ts
export const topicSlug = (topic: WritingTopic) => topic.toLowerCase();
```

That function turns a topic name into its address, so "Interface" lives at `/writing/topic/interface`.

[^grid]: The grid is the same `.grid-12` utility the case studies use, so a post lines up with the rest of the site.
