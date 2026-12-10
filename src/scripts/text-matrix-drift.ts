// /writing only: while the pointer is over a text-matrix mark, its characters drift toward it
// and spring back when it leaves. Only with a hovering pointer and no reduced-motion request;
// otherwise the static SVG stays as it is. A canvas covers the SVG only while it moves,
// reads the glyphs from the SVG itself, and pauses when the mark scrolls off-screen.

const QUERY = '(hover: hover) and (prefers-reduced-motion: no-preference)';
/** Pull reaches this far from the pointer, in cells. */
const REACH = 4;
/** The furthest a glyph moves, in cells. */
const MAX_SHIFT = 0.35;
/** Share of the remaining distance covered each frame. */
const EASE = 0.15;

interface Glyph {
	x: number;
	y: number;
	char: string;
	size: number;
	red: boolean;
	dx: number;
	dy: number;
}

function readGlyphs(svg: SVGSVGElement): Glyph[] {
	const glyphs: Glyph[] = [];
	for (const text of svg.querySelectorAll('text')) {
		const xs = (text.getAttribute('x') ?? '').split(' ').map(Number);
		const y = Number(text.getAttribute('y'));
		const size = parseFloat(getComputedStyle(text).fontSize);
		const red = text.classList.contains('r');
		[...(text.textContent ?? '')].forEach((char, i) => glyphs.push({ x: xs[i], y, char, size, red, dx: 0, dy: 0 }));
	}
	return glyphs;
}

function attach(svg: SVGSVGElement, wrap: HTMLElement, signal: AbortSignal) {
	const glyphs = readGlyphs(svg);
	const cell = Number(svg.dataset.cell);
	const { width: viewWidth } = svg.viewBox.baseVal;
	const svgStyle = getComputedStyle(svg);
	const ink = svgStyle.fill;
	const red = getComputedStyle(svg.querySelector('.r') ?? svg).fill;
	const font = `${svgStyle.fontWeight} SIZEpx ${svgStyle.fontFamily}`;

	let canvas: HTMLCanvasElement | null = null;
	let context: CanvasRenderingContext2D | null = null;
	let pointer: { x: number; y: number } | null = null;
	let onScreen = true;
	let frame = 0;

	const start = () => {
		const rect = svg.getBoundingClientRect();
		const ratio = devicePixelRatio || 1;
		canvas = document.createElement('canvas');
		canvas.setAttribute('aria-hidden', 'true');
		canvas.width = Math.round(rect.width * ratio);
		canvas.height = Math.round(rect.height * ratio);
		Object.assign(canvas.style, { position: 'absolute', inset: '0', inlineSize: '100%', blockSize: '100%' });
		context = canvas.getContext('2d');
		if (!context) return;
		const scale = (rect.width / viewWidth) * ratio;
		context.setTransform(scale, 0, 0, scale, 0, 0);
		context.textAlign = 'center';
		context.textBaseline = 'middle';
		wrap.append(canvas);
		svg.style.visibility = 'hidden';
	};

	const stop = () => {
		cancelAnimationFrame(frame);
		frame = 0;
		canvas?.remove();
		canvas = context = null;
		svg.style.visibility = '';
	};

	const tick = () => {
		frame = 0;
		if (!context || !canvas) return;
		let moving = false;
		context.clearRect(0, 0, canvas.width, canvas.height);
		for (const glyph of glyphs) {
			let tx = 0;
			let ty = 0;
			if (pointer) {
				const vx = pointer.x - glyph.x;
				const vy = pointer.y - glyph.y;
				const distance = Math.hypot(vx, vy);
				const pull = Math.max(0, 1 - distance / (REACH * cell));
				if (distance > 0 && pull > 0) {
					const shift = Math.min(distance, MAX_SHIFT * cell) * pull;
					tx = (vx / distance) * shift;
					ty = (vy / distance) * shift;
				}
			}
			glyph.dx += (tx - glyph.dx) * EASE;
			glyph.dy += (ty - glyph.dy) * EASE;
			if (Math.abs(tx - glyph.dx) > 0.01 || Math.abs(ty - glyph.dy) > 0.01) moving = true;
			context.font = font.replace('SIZE', String(glyph.size));
			context.fillStyle = glyph.red ? red : ink;
			context.fillText(glyph.char, glyph.x + glyph.dx, glyph.y + glyph.dy);
		}
		if (!pointer && !moving) return stop();
		if (moving && onScreen) frame = requestAnimationFrame(tick);
	};

	const wake = () => {
		if (!frame && onScreen) frame = requestAnimationFrame(tick);
	};

	// On the wrapper: the SVG itself only takes pointer events over painted glyphs.
	wrap.addEventListener(
		'pointermove',
		(event) => {
			if (!canvas) start();
			const rect = svg.getBoundingClientRect();
			const toView = viewWidth / rect.width;
			pointer = { x: (event.clientX - rect.left) * toView, y: (event.clientY - rect.top) * toView };
			wake();
		},
		{ signal },
	);
	wrap.addEventListener(
		'pointerleave',
		() => {
			pointer = null;
			wake();
		},
		{ signal },
	);

	const observer = new IntersectionObserver(([entry]) => {
		onScreen = entry.isIntersecting;
		if (onScreen) {
			if (canvas) wake();
		} else {
			cancelAnimationFrame(frame);
			frame = 0;
		}
	});
	observer.observe(svg);
	signal.addEventListener('abort', () => {
		observer.disconnect();
		for (const glyph of glyphs) glyph.dx = glyph.dy = 0;
		stop();
	});
}

const query = matchMedia(QUERY);
let controller: AbortController | null = null;

async function update() {
	controller?.abort();
	controller = null;
	if (!query.matches) return;
	controller = new AbortController();
	const { signal } = controller;
	await document.fonts.ready;
	if (signal.aborted) return;
	for (const svg of document.querySelectorAll<SVGSVGElement>('.writing-list svg.text-matrix')) {
		const wrap = svg.parentElement;
		if (!wrap) continue;
		wrap.style.position = 'relative';
		attach(svg, wrap, signal);
	}
}

query.addEventListener('change', update);
update();
