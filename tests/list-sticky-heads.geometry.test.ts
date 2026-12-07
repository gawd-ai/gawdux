// @vitest-environment node
/**
 * A list's column heads stick to the top of its one scroller, measured in
 * real Chromium at 1440, light and dark: ListSurface's page list holding
 * flowbite's Table as a host writes it, with no class of the library's on
 * the table. flowbite wraps its table in a `div.relative.overflow-x-auto`
 * of its own, between the list's scroller and the table: that wrapper was
 * a scroll box of its own, the heads stuck to it, it grew with the rows and
 * never scrolled, so the heads rode away with the rows; and the heads stuck
 * only on a table carrying `.list-table`, which no host's flowbite table
 * did. Now nothing between the scroller and the list's table scrolls on its
 * own, the heads of the list's table stick to the scroller's top edge as
 * the rows scroll under them, and a table inside a row (an opened row's
 * detail) keeps its heads with its row and its own sideways scroller.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import Harness from './fixtures/ListStickyHeadsHarness.svelte';

const FIXTURE = 'tests/fixtures/ListStickyHeadsHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

/** The scroller, the list's heads, its first row, the detail's heads, and every box between scroller and table that scrolls. */
async function read(page: Page) {
	return page.evaluate(() => {
		const scroller = document.querySelector<HTMLElement>('.list-table-scroll')!;
		const table = scroller.querySelector<HTMLElement>('[data-list-table]')!;
		const between: string[] = [];
		for (let box = table.parentElement; box && box !== scroller; box = box.parentElement) {
			const style = getComputedStyle(box);
			if (style.overflowX !== 'visible' || style.overflowY !== 'visible') {
				between.push(`${box.tagName.toLowerCase()}.${box.className} (${style.overflowX} ${style.overflowY})`);
			}
		}
		const top = scroller.getBoundingClientRect().top + scroller.clientTop;
		const heads = [...table.querySelectorAll<HTMLElement>(':scope > thead th')].map(
			(th) => th.getBoundingClientRect().top - top
		);
		const detailHead = scroller.querySelector<HTMLElement>('[data-detail-table] th')!;
		const detailRow = detailHead.closest('tr')!.parentElement!.closest('tr')!;
		return {
			scrollTop: scroller.scrollTop,
			range: scroller.scrollHeight - scroller.clientHeight,
			between,
			heads,
			headBackground: getComputedStyle(table.querySelector('thead th')!).backgroundColor,
			firstRow: table.querySelector<HTMLElement>(':scope > tbody > tr')!.getBoundingClientRect().top - top,
			detailHead: detailHead.getBoundingClientRect().top - detailRow.getBoundingClientRect().top,
			detailHeadPosition: getComputedStyle(detailHead).position,
			detailScroll: getComputedStyle(scroller.querySelector('[data-detail-scroll]')!).overflowX
		};
	});
}

async function scrollList(page: Page, by: number) {
	await page.$eval('.list-table-scroll', (scroller, y) => scroller.scrollTo({ top: y }), by);
	await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

describe.skipIf(GEOMETRY_SKIP !== null)("a list's column heads stick to its one scroller", () => {
	for (const dark of [false, true]) {
		const theme = dark ? 'dark' : 'light';
		it(`keeps the heads at the scroller's top as the rows scroll under them at 1440, ${theme}`, async () => {
			const page = await livePage(browser, Harness, FIXTURE, 1440, {}, dark);
			const before = await read(page);
			expect(before.between, 'nothing between the scroller and the table scrolls').toEqual([]);
			expect(before.range).toBeGreaterThan(400);
			for (const head of before.heads) expect(head).toBeCloseTo(0, 0);

			await scrollList(page, 400);
			const after = await read(page);
			expect(after.scrollTop).toBe(400);
			// The heads stay at the scroller's top edge; the rows moved under them.
			for (const head of after.heads) expect(Math.abs(head), `a head at ${head}px`).toBeLessThan(0.5);
			expect(after.firstRow).toBeLessThan(before.firstRow - 350);
			// The heads are drawn on a surface, so a row passing under them does not show through.
			expect(after.headBackground).not.toBe('rgba(0, 0, 0, 0)');

			// To the end and back: the heads never leave the top.
			await scrollList(page, after.range);
			for (const head of (await read(page)).heads) expect(Math.abs(head)).toBeLessThan(0.5);
			await scrollList(page, 0);
			for (const head of (await read(page)).heads) expect(Math.abs(head)).toBeLessThan(0.5);
			await page.close();
		}, 60_000);
	}

	it("keeps a detail's own table heads with its row and its own sideways scroller", async () => {
		const page = await livePage(browser, Harness, FIXTURE, 1440);
		await scrollList(page, 400);
		const got = await read(page);
		expect(got.detailHeadPosition).not.toBe('sticky');
		expect(got.detailHead).toBeGreaterThanOrEqual(0);
		expect(got.detailHead).toBeLessThan(40);
		expect(got.detailScroll).toBe('auto');
		await page.close();
	}, 60_000);
});
