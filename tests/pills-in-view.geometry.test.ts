// @vitest-environment node
/**
 * A row of quick filters wider than its box keeps its pressed pill in view,
 * measured in real Chromium at 390 (FilterPillRow, alone and in a query
 * bar beside its filter button):
 * - As it mounts, a pressed pill past the ones that fit stands whole inside
 *   the row and clear of its fades. The row kept its scroll at 0, and the
 *   fourth or fifth of five pills stood behind the fade, off the screen.
 * - When the pressed pill changes, the row scrolls to it: at once when the
 *   reader prefers reduced motion.
 * - Only the row scrolls, never the page around it.
 * - In a query bar without a search, ten pills and the filter button stay
 *   on one line at 700 and 900, the pills scrolling in what the button
 *   leaves. From their own width the pills took the line and sent the
 *   button to a second.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import Harness from './fixtures/PillsInViewHarness.svelte';

const FIXTURE = 'tests/fixtures/PillsInViewHarness.svelte';
const FADE = 24;

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

/** Each row: its scroll, its box, its pressed pill's box, and the page's scroll. */
async function read(page: Page) {
	return page.evaluate(() => {
		const rows = (['alone', 'bar'] as const).map((where) => {
			const row = document.querySelector<HTMLElement>(`[data-${where}] .filter-pill-viewport`)!;
			const r = row.getBoundingClientRect();
			const pressed = row.querySelector<HTMLElement>('[data-strip-current]');
			const p = pressed?.getBoundingClientRect();
			return {
				where,
				scrolls: row.scrollWidth > row.clientWidth + 1,
				scrollLeft: row.scrollLeft,
				max: row.scrollWidth - row.clientWidth,
				left: r.left,
				right: r.right,
				pressed: p ? { left: p.left, right: p.right } : null
			};
		});
		return { rows, page: [window.scrollX, window.scrollY] };
	});
}

type Row = Awaited<ReturnType<typeof read>>['rows'][number];

/** The pressed pill stands whole in the row, clear of a fade at an edge where more lies. */
function inView(row: Row) {
	const startFade = row.scrollLeft > 1 ? FADE : 0;
	const endFade = row.scrollLeft < row.max - 1 ? FADE : 0;
	expect(row.pressed, `${row.where}: a pill is pressed`).not.toBeNull();
	expect(row.pressed!.left, `${row.where}: the pill's start`).toBeGreaterThanOrEqual(row.left + startFade - 0.5);
	expect(row.pressed!.right, `${row.where}: the pill's end`).toBeLessThanOrEqual(row.right - endFade + 0.5);
}

const settle = (page: Page) =>
	page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

describe.skipIf(GEOMETRY_SKIP !== null)('a row of quick filters keeps its pressed pill in view', () => {
	for (const [initial, removable] of [
		['e', false],
		['d', false],
		['e', true]
	] as const) {
		it(`shows pill ${initial}${removable ? ' with its remove control' : ''} as it mounts at 390`, async () => {
			const page = await livePage(browser, Harness, FIXTURE, 390, { initial, removable });
			const { rows, page: scroll } = await read(page);
			for (const row of rows) {
				expect(row.scrolls, `${row.where}: the pills do not fit`).toBe(true);
				expect(row.scrollLeft, `${row.where}: the row scrolled`).toBeGreaterThan(0);
				inView(row);
			}
			expect(scroll).toEqual([0, 0]);
			await page.close();
		}, 60_000);
	}

	it('scrolls to the pill pressed, at once for a reader who prefers reduced motion', async () => {
		const page = await livePage(browser, Harness, FIXTURE, 390, { initial: 'e' });
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.evaluate(() => document.querySelector<HTMLElement>('[data-press="a"]')!.click());
		await settle(page);
		let { rows, page: scroll } = await read(page);
		for (const row of rows) {
			expect(row.scrollLeft, `${row.where}: back at the start`).toBe(0);
			inView(row);
		}
		await page.evaluate(() => document.querySelector<HTMLElement>('[data-press="d"]')!.click());
		await settle(page);
		({ rows, page: scroll } = await read(page));
		for (const row of rows) inView(row);
		expect(scroll).toEqual([0, 0]);
		await page.close();
	}, 60_000);

	it('scrolls to the pill pressed smoothly otherwise, ending with it in view', async () => {
		const page = await livePage(browser, Harness, FIXTURE, 390, { initial: 'a' });
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.evaluate(() => document.querySelector<HTMLElement>('[data-press="e"]')!.click());
		await page.waitForTimeout(1000);
		const { rows, page: scroll } = await read(page);
		for (const row of rows) inView(row);
		expect(scroll).toEqual([0, 0]);
		await page.close();
	}, 60_000);

	it('leaves a row whose pills all show at its start at 1440', async () => {
		const page = await livePage(browser, Harness, FIXTURE, 1440, { initial: 'e' });
		const { rows } = await read(page);
		for (const row of rows) {
			expect(row.scrolls).toBe(false);
			expect(row.scrollLeft).toBe(0);
		}
		await page.close();
	}, 60_000);

	for (const width of [700, 900, 1440]) {
		it(`keeps ten pills and the filter button on one line in a bar without a search at ${width}`, async () => {
			const page = await livePage(browser, Harness, FIXTURE, width, { initial: 'a', many: true });
			const line = await page.evaluate(() => {
				const bar = document.querySelector<HTMLElement>('[data-bar] .list-query-bar')!;
				const pills = bar.querySelector<HTMLElement>('.list-query-quick-filters')!.getBoundingClientRect();
				const button = bar.querySelector<HTMLElement>('.list-query-filter-button')!.getBoundingClientRect();
				const row = bar.querySelector<HTMLElement>('.filter-pill-viewport')!;
				return {
					barRight: bar.getBoundingClientRect().right,
					pills: { top: pills.top, bottom: pills.bottom, right: pills.right },
					button: { top: button.top, bottom: button.bottom, left: button.left, right: button.right },
					scrolls: row.scrollWidth > row.clientWidth + 1
				};
			});
			// One line: the button beside the pills, not under them.
			expect(line.button.top).toBeLessThan(line.pills.bottom);
			expect(line.button.left).toBeGreaterThanOrEqual(line.pills.right - 0.5);
			expect(line.button.right).toBeCloseTo(line.barRight, 0);
			expect(line.scrolls, 'ten pills scroll in what the button leaves').toBe(true);
			await page.close();
		}, 60_000);
	}
});
