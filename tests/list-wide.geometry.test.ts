// @vitest-environment node
/**
 * A register wider than its list at a desk, measured in real Chromium at
 * 1440: ListSurface's page list holding flowbite's Table, whose body cells
 * keep flowbite's own `whitespace-nowrap`, with a name made of words and a
 * sentence beside a serial, a version, a pill, a stamp and a figure.
 * - A table wider than the list scrolls sideways in the list's one scroller
 *   and says so with the house's fade (scrollEdges): at the end where more
 *   lies, at both while it is between, at the start at its end; the last
 *   column comes whole into view, nothing is clipped, the heads stay stuck,
 *   and the fade leaves the scroller's own scrollbars whole. The scroller
 *   drew no fade, so a cut table read as a whole one.
 * - A cell marked `.cell-wrap` (the name, the reason) wraps between its
 *   words, never inside one, so the same table fits its list; every other
 *   cell (the serial, the version, the pill, the stamp, the figure) stays on
 *   one line. Without the mark nothing wraps.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import Harness from './fixtures/ListWideHarness.svelte';

const FIXTURE = 'tests/fixtures/ListWideHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

async function read(page: Page) {
	return page.evaluate(() => {
		const scroller = document.querySelector<HTMLElement>('.list-table-scroll')!;
		const table = scroller.querySelector<HTMLElement>('[data-list-table]')!;
		const view = scroller.getBoundingClientRect();
		const style = getComputedStyle(scroller);
		/** The lines some boxes stand on: tops more than 6px apart are lines apart (a pill's icon and its word are one line). */
		const count = (rects: DOMRectList) => {
			const tops = [...rects].filter((rect) => rect.width > 0).map((rect) => rect.top).sort((a, b) => a - b);
			return tops.reduce((n, top, index) => (index > 0 && top - tops[index - 1]! > 6 ? n + 1 : n), tops.length ? 1 : 0);
		};
		/** How many lines each word of a cell's text is drawn on, and the lines of the whole. */
		const lines = (element: Element) => {
			const text = element.firstChild?.nodeType === Node.TEXT_NODE ? (element.firstChild as Text) : null;
			const range = document.createRange();
			range.selectNodeContents(element);
			const whole = count(range.getClientRects());
			const words: number[] = [];
			if (text) {
				let at = 0;
				for (const word of text.data.split(' ')) {
					const r = document.createRange();
					r.setStart(text, at);
					r.setEnd(text, at + word.length);
					words.push(count(r.getClientRects()));
					at += word.length + 1;
				}
			}
			return { whole, words };
		};
		const first = (name: string) => scroller.querySelector(`[data-cell="${name}"]`)!;
		return {
			scrollLeft: scroller.scrollLeft,
			range: scroller.scrollWidth - scroller.clientWidth,
			fade: scroller.dataset['scrollFade'] ?? null,
			mask: style.maskImage,
			bars: {
				inline: style.getPropertyValue('--gawdux-scrollbar-inline').trim(),
				block: style.getPropertyValue('--gawdux-scrollbar-block').trim(),
				measured: [scroller.offsetWidth - scroller.clientWidth, scroller.offsetHeight - scroller.clientHeight]
			},
			view: { left: view.left + scroller.clientLeft, right: view.left + scroller.clientLeft + scroller.clientWidth },
			table: { left: table.getBoundingClientRect().left, right: table.getBoundingClientRect().right },
			head: table.querySelector('thead th')!.getBoundingClientRect().top - view.top,
			cells: Object.fromEntries(
				['name', 'reason', 'serial', 'version', 'pill', 'stamp', 'figure'].map((name) => [name, lines(first(name))])
			)
		};
	});
}

async function scrollTo(page: Page, left: number, top = 0) {
	await page.$eval('.list-table-scroll', (scroller, [x, y]) => scroller.scrollTo({ left: x!, top: y! }), [left, top]);
	await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

describe.skipIf(GEOMETRY_SKIP !== null)('a register wider than its list at a desk', () => {
	for (const dark of [false, true]) {
		it(`scrolls sideways in the list's scroller and says so with the fade at 1440, ${dark ? 'dark' : 'light'}`, async () => {
			const page = await livePage(browser, Harness, FIXTURE, 1440, {}, dark);
			const start = await read(page);
			expect(start.range, 'the table is wider than the list').toBeGreaterThan(100);
			expect(start.fade).toBe('end');
			expect(start.mask).not.toBe('none');
			// The fade leaves the scroller's own scrollbars whole: it knows the room they take.
			expect(start.bars.inline).toBe(`${start.bars.measured[0]}px`);
			expect(start.bars.block).toBe(`${start.bars.measured[1]}px`);

			await scrollTo(page, Math.round(start.range / 2), 300);
			const middle = await read(page);
			expect(middle.fade).toBe('both');
			expect(Math.abs(middle.head)).toBeLessThan(0.5);

			await scrollTo(page, start.range, 300);
			const end = await read(page);
			expect(end.fade).toBe('start');
			// The last column comes whole into view: nothing is clipped past the scroller.
			expect(end.table.right).toBeLessThanOrEqual(end.view.right + 0.5);
			expect(Math.abs(end.head)).toBeLessThan(0.5);
			await page.close();
		}, 60_000);
	}

	it('wraps a cell marked .cell-wrap between its words and keeps every other cell on one line, so the table fits', async () => {
		const plain = await livePage(browser, Harness, FIXTURE, 1440, { wrap: false });
		const without = await read(plain);
		await plain.close();
		expect(without.cells['name']!.whole).toBe(1);
		expect(without.cells['reason']!.whole).toBe(1);

		const page = await livePage(browser, Harness, FIXTURE, 1440, { wrap: true });
		const got = await read(page);
		expect(got.range, 'the table fits its list').toBeLessThanOrEqual(1);
		expect(got.fade).toBeNull();
		for (const name of ['name', 'reason']) {
			expect(got.cells[name]!.whole, `${name} wraps`).toBeGreaterThan(1);
			expect(got.cells[name]!.words.every((count) => count === 1), `${name} never breaks inside a word`).toBe(true);
		}
		for (const name of ['serial', 'version', 'pill', 'stamp', 'figure']) {
			expect(got.cells[name]!.whole, `${name} stays on one line`).toBe(1);
		}
		await page.close();
	}, 60_000);
});
