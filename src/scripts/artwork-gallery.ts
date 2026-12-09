// The Fun gallery. The inline bootstrap in ArtworkGallery.astro has already put a piece on the
// wall (from the hash, or at random) and filled its label. This adds Previous/Next (content
// order, wrapping), Shuffle (a bag: nothing repeats until every piece has had its turn), the
// index links, Back/Forward through hashchange, and ←/→. Spec: .claude/rules/fun.md.

const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');

function shuffled(indexes: number[]): number[] {
	const bag = [...indexes];
	for (let i = bag.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[bag[i], bag[j]] = [bag[j], bag[i]];
	}
	return bag;
}

// Keys belong to whatever is taking text, and to the lightbox while it is open.
function keysAreTaken(event: KeyboardEvent): boolean {
	if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return true;
	const target = event.target as HTMLElement | null;
	if (target?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return true;
	return Boolean(document.querySelector('dialog[data-lightbox][open]'));
}

function initGallery(root: HTMLElement) {
	const items = [...root.querySelectorAll<HTMLElement>('[data-piece]')];
	const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-index-link]')];
	const counter = root.querySelector<HTMLElement>('[data-gallery-counter]')!;
	const title = root.querySelector<HTMLElement>('[data-gallery-title]')!;
	const group = root.querySelector<HTMLElement>('[data-gallery-group]')!;
	const status = root.querySelector<HTMLElement>('[data-gallery-status]')!;
	const total = items.length;
	const all = items.map((_, i) => i);
	const pad = (n: number) => String(n).padStart(2, '0');

	let current = Math.max(0, items.findIndex((item) => item.hasAttribute('data-current')));
	let bag = shuffled(all.filter((i) => i !== current));
	let busy = false;

	const imageOf = (i: number) => items[i].querySelector('img')!;
	const indexOfHash = (hash: string) => {
		let id = '';
		try {
			id = decodeURIComponent(hash.replace(/^#/, ''));
		} catch {
			return -1;
		}
		return items.findIndex((item) => item.id === id);
	};
	const wrap = (i: number) => (i + total) % total;

	// The bag's next piece, never the one on show. An empty bag refills.
	const draw = () => {
		while (bag[0] === current) bag.shift();
		if (!bag.length) {
			bag = shuffled(all);
			if (bag[0] === current) bag.push(bag.shift()!);
		}
		return bag.shift()!;
	};

	const preloadNeighbours = () => {
		imageOf(wrap(current - 1)).loading = 'eager';
		imageOf(wrap(current + 1)).loading = 'eager';
	};

	const markIndex = () => {
		const hash = `#${items[current].id}`;
		for (const link of links) {
			if (link.getAttribute('href') === hash) link.setAttribute('aria-current', 'true');
			else link.removeAttribute('aria-current');
		}
	};

	const fade = (item: HTMLElement, state: 'data-entering' | 'data-leaving') => {
		item.setAttribute(state, '');
		item.addEventListener('animationend', () => item.removeAttribute(state), { once: true });
	};

	const reveal = (focus: boolean, scroll: boolean) => {
		const figure = items[current].querySelector<HTMLElement>('figure')!;
		if (focus) figure.focus({ preventScroll: true });
		if (scroll) figure.scrollIntoView({ behavior: motion.matches ? 'smooth' : 'instant', block: 'nearest' });
	};

	async function show(next: number, { focus = false, scroll = false } = {}) {
		if (busy) return;
		if (next === current) {
			reveal(focus, scroll);
			return;
		}
		busy = true;
		const image = imageOf(next);
		image.loading = 'eager';
		// Swap once the piece can paint, so the wall never fades to an empty frame.
		await image.decode().catch(() => {});

		const from = items[current];
		const to = items[next];
		from.removeAttribute('data-current');
		to.setAttribute('data-current', '');
		if (motion.matches) {
			fade(from, 'data-leaving');
			fade(to, 'data-entering');
		}
		current = next;

		counter.textContent = `${pad(next + 1)} / ${pad(total)}`;
		title.textContent = to.dataset.title ?? '';
		group.textContent = to.dataset.group ?? '';
		status.textContent = `${to.dataset.title}, ${next + 1} of ${total}`;
		markIndex();
		preloadNeighbours();
		busy = false;
		reveal(focus, scroll);
	}

	// The controls keep the address in step without adding history entries.
	const step = async (next: number) => {
		if (busy) return;
		await show(next);
		history.replaceState(null, '', `#${items[current].id}`);
	};

	root.querySelector('[data-gallery-prev]')!.addEventListener('click', () => step(wrap(current - 1)));
	root.querySelector('[data-gallery-next]')!.addEventListener('click', () => step(wrap(current + 1)));
	root.querySelector('[data-gallery-shuffle]')!.addEventListener('click', () => step(draw()));

	// An index link stays a real link: the address changes and Back returns to the last piece.
	for (const link of links) {
		link.addEventListener('click', (event) => {
			if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
			const next = indexOfHash(link.hash);
			if (next < 0) return;
			event.preventDefault();
			if (busy) return;
			if (location.hash !== link.hash) history.pushState(null, '', link.hash);
			show(next, { focus: true, scroll: true });
		});
	}

	// Back/Forward and a typed hash. Other hashes (#main, #top) are not pieces and pass by.
	window.addEventListener('hashchange', () => {
		const next = indexOfHash(location.hash);
		if (next >= 0) show(next, { focus: true, scroll: true });
	});

	document.addEventListener('keydown', (event) => {
		if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
		if (keysAreTaken(event)) return;
		event.preventDefault();
		step(wrap(current + (event.key === 'ArrowLeft' ? -1 : 1)));
	});

	markIndex();
	if (total > 1) preloadNeighbours();
	else root.querySelector<HTMLElement>('.gallery__controls')!.hidden = true;
}

const root = document.querySelector<HTMLElement>('[data-gallery].is-enhanced');
if (root) initGallery(root);
