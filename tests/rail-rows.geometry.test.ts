// @vitest-environment node
/**
 * The side rail's rows measured in real Chromium while the rail collapses and
 * expands: a label is one line at every width of the rail, so a row is as
 * tall collapsed as expanded and no row below it moves; a label too long for
 * the expanded rail ends in an ellipsis inside the rail. At 1440.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import Rail from './fixtures/shell/RailRowsHarness.svelte';
import { WORDY_RAIL } from './fixtures/shell/shell-fixtures';

const RAIL = 'tests/fixtures/shell/RailRowsHarness.svelte';
const ROOT_LABELS = [...(WORDY_RAIL.rootItems ?? [])].map((item) => item.label);

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

/** Every row of the rail a person can press (a root item's link, a group's button), top to bottom. */
async function rows(page: Page) {
	return page.$$eval('.app-sidebar .sidebar a[href], .app-sidebar .sidebar .dropdown-wrapper > li > button, .app-sidebar .sidebar .dropdown-wrapper button', (elements) =>
		[...new Set(elements)]
			.map((element) => {
				const r = element.getBoundingClientRect();
				const label = element.querySelector(':scope > span');
				const l = label?.getBoundingClientRect();
				return {
					text: label?.textContent?.trim() ?? '',
					top: Math.round(r.top),
					height: Math.round(r.height),
					labelHeight: l ? Math.round(l.height) : 0,
					labelRight: l ? l.right : 0
				};
			})
			.filter((row) => row.height > 0)
	);
}

const settle = (page: Page) => page.waitForTimeout(700);
const places = (list: Awaited<ReturnType<typeof rows>>) => list.map(({ text, top, height }) => ({ text, top, height }));

describe.skipIf(GEOMETRY_SKIP !== null)('the rail rows when the rail collapses', () => {
	it('keeps every row where it was and as tall as it was, collapsed and expanded again', async () => {
		const page = await livePage(browser, Rail, RAIL, 1440);
		await settle(page);
		const expanded = await rows(page);
		// The root items and the group, each a row of the rail.
		for (const label of [...ROOT_LABELS, 'Reference library']) {
			expect(expanded.map((row) => row.text), label).toContain(label);
		}
		const pressed = expanded.filter((row) => [...ROOT_LABELS, 'Reference library'].includes(row.text));

		await page.click('.rail-toggle');
		await settle(page);
		const collapsed = (await rows(page)).filter((row) => pressed.some((was) => was.text === row.text));
		expect(places(collapsed)).toEqual(places(pressed));

		await page.click('.rail-toggle');
		await settle(page);
		const again = (await rows(page)).filter((row) => pressed.some((was) => was.text === row.text));
		expect(places(again)).toEqual(places(pressed));
		await page.close();
	}, 60_000);

	it('draws each label on one line, and ends one too long for the rail in an ellipsis inside it', async () => {
		const page = await livePage(browser, Rail, RAIL, 1440);
		await settle(page);
		const [rail] = await page.$$eval('.app-sidebar', (elements) => elements.map((element) => element.getBoundingClientRect().right));
		const list = await rows(page);
		const lineHeights = new Set(list.filter((row) => ROOT_LABELS.includes(row.text)).map((row) => row.labelHeight));
		// One line each: the long label is no taller than a one-word label.
		expect([...lineHeights]).toHaveLength(1);
		for (const row of list) expect(row.labelRight, row.text).toBeLessThanOrEqual(rail! + 0.5);
		const long = await page.$eval('.app-sidebar .sidebar a[href="/app/change-controls"] > span', (element) => ({
			clipped: element.scrollWidth > element.clientWidth,
			overflow: getComputedStyle(element).textOverflow
		}));
		expect(long).toEqual({ clipped: true, overflow: 'ellipsis' });
		await page.close();
	}, 60_000);
});
