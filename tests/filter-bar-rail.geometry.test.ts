// @vitest-environment node
/**
 * The filter bar's rail row measured in real Chromium: a rail that draws
 * nothing takes no room, also when the host keeps hidden elements in the slot
 * (fleet's saved views keep their save and delete forms there), so the filter
 * row stands as far below the bar's top as with no rail at all. A drawn rail
 * still stands above the row. At 1440.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import Harness from './fixtures/FilterBarRailHarness.svelte';

const FIXTURE = 'tests/fixtures/FilterBarRailHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

/** The filter row's distance from the bar's top edge, in CSS px. */
async function rowOffset(page: Page): Promise<number> {
	return page.$eval('.filter-bar', (bar) => {
		const row = bar.querySelector('.filter-row') as HTMLElement;
		return Math.round(row.getBoundingClientRect().top - bar.getBoundingClientRect().top);
	});
}

describe.skipIf(GEOMETRY_SKIP !== null)('the filter bar rail', () => {
	it('takes no room when it holds only hidden elements', async () => {
		const none = await rowOffset(await livePage(browser, Harness, FIXTURE, 1440, { rail: 'none' }));
		const hidden = await rowOffset(await livePage(browser, Harness, FIXTURE, 1440, { rail: 'hidden' }));
		expect(hidden).toBe(none);
	});

	it('still stands above the filter row when it draws something', async () => {
		const none = await rowOffset(await livePage(browser, Harness, FIXTURE, 1440, { rail: 'none' }));
		const shown = await rowOffset(await livePage(browser, Harness, FIXTURE, 1440, { rail: 'shown' }));
		expect(shown).toBeGreaterThanOrEqual(none + 32);
	});
});
