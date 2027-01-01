// The All work filter: one skill at a time, kept in the address (/other-works#code) so a
// filtered list can be shared. The rows are already in the page; this only hides and shows them.
import { matches, statusText } from '../lib/work-filter';

const root = document.querySelector<HTMLElement>('[data-work-index]');

if (root) {
	const buttons = [...root.querySelectorAll<HTMLButtonElement>('button[data-fit]')];
	const rows = [...root.querySelectorAll<HTMLTableRowElement>('tr[data-fit]')];
	const status = root.querySelector<HTMLElement>('[data-work-index-status]');

	const show = (fit: string) => {
		for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.fit === fit));
		for (const row of rows) row.hidden = !matches(row.dataset.fit ?? '', fit);
	};

	/** The skill in the address, or all work when it names none. */
	const fromAddress = () => {
		const hash = location.hash.slice(1);
		return buttons.some((button) => button.dataset.fit === hash) ? hash : '';
	};

	for (const button of buttons) {
		button.addEventListener('click', () => {
			const fit = button.dataset.fit ?? '';
			show(fit);
			if (status) status.textContent = statusText(rows.filter((row) => !row.hidden).length, rows.length);
			history.replaceState(history.state, '', fit ? `#${fit}` : location.pathname + location.search);
		});
	}

	window.addEventListener('hashchange', () => {
		// #contact and #top are places on the page, not filters.
		if (!location.hash || fromAddress()) show(fromAddress());
	});

	show(fromAddress());
}
