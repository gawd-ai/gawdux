/**
 * A tab strip that scrolls sideways keeps its open tab in view: the open tab
 * stands whole inside the strip and clear of the fades at its edges
 * (`scrollEdges`), so the reader always sees which tab is open, also when
 * the page opens on a tab past the ones that fit (a link to that tab).
 *
 * `openTabInView` brings the open tab (`[role="tab"].active`) into view as
 * the strip mounts, at once and with no animation, so the first paint shows
 * it; when the open tab changes (a press, a link, the address), with a
 * smooth scroll unless the reader prefers reduced motion; and a tab that
 * takes the focus (the keyboard) the same way. While the reader has not
 * scrolled the strip by hand, a change of the strip's or the open tab's
 * size (the page's status arriving or changing, a font) keeps the open tab
 * in view too. It scrolls the strip alone, never the page around it, and
 * does nothing while every tab shows. A strip that snaps its tabs
 * (`.gawdux-tab-strip`) is scrolled to one of its rest positions, so the
 * snap that follows a scroll never moves the tab back under a fade.
 *
 * The same holds for any strip with one current item: a row of filter
 * pills keeps its pressed pill in view (`current` and `item` name them).
 */

/** A box along the strip's inline axis, in CSS px. */
export type InlineBox = { left: number; right: number };

/**
 * Where the strip scrolls (its `scrollLeft`) so `tab` stands whole inside
 * it and clear of the fades it draws at that position: `margin` wide at an
 * edge where more of the strip lies, none at an edge it rests against. The
 * tab is given in the strip's scroll coordinates (its box's left at
 * `scrollLeft` 0); `min` and `max` bound `scrollLeft`. With `snaps`, the
 * strip's rest positions, the answer is one of them or an end; without,
 * any position. Of the positions that show the tab, the one nearest the
 * strip's own; the strip's own when it already does. When none can (a tab
 * wider than the strip less its fades), the tab's start.
 */
export function revealLeft({
	tab,
	scrollLeft,
	width,
	min,
	max,
	margin,
	snaps = []
}: {
	tab: InlineBox;
	scrollLeft: number;
	width: number;
	min: number;
	max: number;
	margin: number;
	snaps?: readonly number[];
}): number {
	const clamp = (left: number) => Math.min(max, Math.max(min, left));
	const shows = (left: number) =>
		tab.left >= left + (left > min + 1 ? margin : 0) - 0.5 &&
		tab.right <= left + width - (left < max - 1 ? margin : 0) + 0.5;
	if (shows(scrollLeft)) return scrollLeft;
	const candidates = (
		snaps.length > 0 ? [...snaps, min, max] : [tab.left - margin, tab.right + margin - width, min, max]
	).map(clamp);
	let best: number | null = null;
	for (const left of candidates) {
		if (!shows(left)) continue;
		if (best === null || Math.abs(left - scrollLeft) < Math.abs(best - scrollLeft)) best = left;
	}
	return best ?? clamp(tab.left - margin);
}

/** A length in CSS px: px, rem or em as the strip reads it; `fallback` otherwise. */
function lengthPx(value: string, node: HTMLElement, fallback: number): number {
	const text = value.trim();
	const n = Number.parseFloat(text);
	if (!Number.isFinite(n)) return fallback;
	if (text.endsWith('rem')) {
		return n * Number.parseFloat(getComputedStyle(document.documentElement).fontSize || '16');
	}
	if (text.endsWith('em')) return n * Number.parseFloat(getComputedStyle(node).fontSize || '16');
	return n;
}

const OPEN_TAB = '[role="tab"].active';

/** What a strip holds: its current item, and the items that take the focus. */
export type StripItems = { current: string; item: string };

const TABS: StripItems = { current: OPEN_TAB, item: '[role="tab"]' };

/** Scrolls `strip` so `tab` stands whole in it, clear of its fades. */
function reveal(strip: HTMLElement, tab: HTMLElement, behavior: ScrollBehavior) {
	const width = strip.clientWidth;
	const range = strip.scrollWidth - width;
	// Nothing to scroll: every tab shows, or the strip is not laid out.
	if (width === 0 || range <= 1) return;
	const style = getComputedStyle(strip);
	const rtl = style.direction === 'rtl';
	const scrollLeft = strip.scrollLeft;
	const origin = strip.getBoundingClientRect().left + strip.clientLeft - scrollLeft;
	const box = tab.getBoundingClientRect();
	// A strip that snaps rests with a child's start at its scroll padding.
	const snaps =
		!rtl && style.scrollSnapType !== 'none'
			? Array.from(strip.children).map(
					(child) =>
						child.getBoundingClientRect().left -
						origin -
						(Number.parseFloat(style.scrollPaddingInlineStart) || 0)
				)
			: [];
	const left = revealLeft({
		tab: { left: box.left - origin, right: box.right - origin },
		scrollLeft,
		width,
		min: rtl ? -range : 0,
		max: rtl ? 0 : range,
		margin: lengthPx(style.getPropertyValue('--gawdux-scroll-fade-size'), strip, 24),
		snaps
	});
	if (Math.abs(left - scrollLeft) < 0.5) return;
	if (typeof strip.scrollTo === 'function') strip.scrollTo({ left, behavior });
	else strip.scrollLeft = left;
}

/**
 * Keeps the open tab of `strip` in view as it mounts, changes or takes the
 * focus; with `items`, the strip's current item and its items.
 */
export function openTabInView(strip: HTMLElement, items: StripItems = TABS): { destroy(): void } {
	/** The open tab last brought into view. */
	let shown: HTMLElement | null = null;
	/** False once the reader scrolls the strip by hand, until a tab opens. */
	let following = true;
	let laneWidth = -1;
	let tabWidth = -1;

	const motion = (): ScrollBehavior =>
		typeof window.matchMedia === 'function' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches
			? 'instant'
			: 'smooth';

	const sized = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => resized());
	const watch = () => {
		laneWidth = strip.clientWidth;
		tabWidth = shown?.offsetWidth ?? -1;
		if (!sized) return;
		sized.disconnect();
		sized.observe(strip);
		if (shown) sized.observe(shown);
	};
	function resized() {
		const lane = strip.clientWidth;
		const tab = shown?.offsetWidth ?? -1;
		if (lane === laneWidth && tab === tabWidth) return;
		laneWidth = lane;
		tabWidth = tab;
		if (following && shown) reveal(strip, shown, 'instant');
	}

	const follow = (behavior: ScrollBehavior) => {
		shown = strip.querySelector<HTMLElement>(items.current);
		following = true;
		watch();
		if (shown) reveal(strip, shown, behavior);
	};

	const changed =
		typeof MutationObserver === 'undefined'
			? null
			: new MutationObserver(() => {
					if (strip.querySelector<HTMLElement>(items.current) !== shown) follow(motion());
				});
	changed?.observe(strip, {
		subtree: true,
		childList: true,
		attributes: true,
		attributeFilter: ['class', 'aria-pressed', 'aria-selected', 'data-strip-current']
	});

	const focused = (event: FocusEvent) => {
		const target = event.target instanceof Element ? event.target : null;
		const tab = target?.closest<HTMLElement>(items.item);
		if (tab && strip.contains(tab)) reveal(strip, tab, motion());
	};
	const byHand = () => {
		following = false;
	};
	strip.addEventListener('focusin', focused);
	strip.addEventListener('wheel', byHand, { passive: true });
	strip.addEventListener('touchstart', byHand, { passive: true });

	// As it mounts: at once, so the first paint shows the open tab.
	follow('instant');

	return {
		destroy() {
			sized?.disconnect();
			changed?.disconnect();
			strip.removeEventListener('focusin', focused);
			strip.removeEventListener('wheel', byHand);
			strip.removeEventListener('touchstart', byHand);
		}
	};
}
