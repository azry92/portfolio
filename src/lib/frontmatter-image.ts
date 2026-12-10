// An image file named in an entry's own frontmatter, resolved against the Markdown file.
// The collections only hand over processed images, so build-time sharp work reads the path here.
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

export async function frontmatterImagePath(markdownPath: string, key: string): Promise<string> {
	const markdown = await readFile(markdownPath, 'utf8');
	const value = new RegExp(`^${key}:\\s*["']?([^"'\\n]+?)["']?\\s*$`, 'm').exec(markdown)?.[1];
	if (!value) throw new Error(`${markdownPath}: no ${key} in the frontmatter`);
	return resolve(dirname(markdownPath), value);
}
