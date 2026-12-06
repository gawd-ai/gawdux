// @vitest-environment node
/**
 * The command bar's acts measured in real Chromium. On a touch pointer every
 * act a page puts in the bar (a button and a link in the left, center and
 * right zones, Flowbite's and plain ones, a glyph alone) is a 44px target:
 * the bar's skin held them at its 36px height, above the touch rule's 44px.
 * Each stays whole inside its zone and inside the bar, its focus ring too,
 * and the pagination's chevrons stay the pill's, not acts. With a fine
 * pointer the acts keep the bar's 36px height, at a phone's width as at a
 * desk. On touch at 360, 390 and 900; with a mouse at 390 and 1440.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { boxes } from '../src/lib/test-support';
import { GEOMETRY_SKIP, geometry, serverPage } from './support/geometry';
import Harness from './fixtures/CommandBarActsHarness.svelte';

/** The acts in the order they read, by name: the chevrons are not among them. */
const ACTS = ['Back', 'Open map', 'Edit', 'Export', 'Close', 'Help'];
/** A keyboard focus ring's reach past the act (outline 2px, offset 2px). */
const RING = 4;

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

/** The harness at `width`, on a touch pointer (a phone's context) or a mouse. */
async function at(width: number, touch: boolean): Promise<Page> {
	// A touch pointer is the context's: the page opens in one made with it.
	const host = touch
		? ({
				newPage: async (options: object) =>
					(await browser.newContext({ ...options, hasTouch: true, isMobile: true })).newPage()
			} as unknown as Browser)
		: browser;
	const page = await serverPage(host, Harness, width);
	expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(touch);
	return page;
}

/**
 * Every act in the bar (a button or a link the zone holds itself), with its
 * box and whether a box between it and the bar that clips what overflows it
 * cuts the act, or its focus ring above or below.
 */
async function acts(page: Page) {
	return page.$$eval('[data-page-frame-bar] > .cmd-bar-zone > :is(button, a)', (elements, ring) =>
		elements.map((element) => {
			const r = element.getBoundingClientRect();
			const cutBy: string[] = [];
			for (let box = element.parentElement; box; box = box.parentElement) {
				const style = getComputedStyle(box);
				if (style.overflowX !== 'visible' || style.overflowY !== 'visible') {
					const outer = box.getBoundingClientRect();
					const top = outer.top + box.clientTop;
					const left = outer.left + box.clientLeft;
					const bottom = top + box.clientHeight;
					const right = left + box.clientWidth;
					if (
						r.left < left - 0.5 ||
						r.right > right + 0.5 ||
						r.top - ring < top - 0.5 ||
						r.bottom + ring > bottom + 0.5
					)
						cutBy.push(box.className);
				}
				if (box.hasAttribute('data-page-frame-bar')) break;
			}
			return {
				label: element.getAttribute('aria-label') ?? element.textContent?.trim() ?? '',
				left: r.left,
				right: r.right,
				top: r.top,
				bottom: r.bottom,
				width: r.width,
				height: r.height,
				cutBy
			};
		}),
		RING
	);
}

describe.skipIf(GEOMETRY_SKIP !== null)('the command bar on a touch pointer', () => {
	for (const width of [360, 390, 900]) {
		it(`draws every act as a 44px target, whole inside its zone and the bar, at ${width}`, async () => {
			const page = await at(width, true);
			const [bar] = await boxes(page, '[data-page-frame-bar]');
			const found = await acts(page);
			expect(found.map((act) => act.label)).toEqual(ACTS);
			for (const act of found) {
				expect(act.height, act.label).toBeGreaterThanOrEqual(44);
				expect(act.width, act.label).toBeGreaterThanOrEqual(44);
				expect(act.cutBy, act.label).toEqual([]);
				expect(act.top, act.label).toBeGreaterThanOrEqual(bar!.top);
				expect(act.bottom, act.label).toBeLessThanOrEqual(bar!.bottom);
				expect(act.left, act.label).toBeGreaterThanOrEqual(bar!.left);
				expect(act.right, act.label).toBeLessThanOrEqual(bar!.right);
			}
			// Nothing in the page scrolls sideways.
			expect(
				await page.evaluate(
					() => document.documentElement.scrollWidth <= document.documentElement.clientWidth
				)
			).toBe(true);
			// The pagination's chevrons are the pill's, inside the bar.
			for (const chevron of await boxes(page, '[data-page-frame-bar] .pagination-pill .pp-btn')) {
				expect(chevron.top).toBeGreaterThanOrEqual(bar!.top);
				expect(chevron.bottom).toBeLessThanOrEqual(bar!.bottom);
			}
			await page.context().close();
		});
	}
});

describe.skipIf(GEOMETRY_SKIP !== null)('the command bar with a mouse', () => {
	for (const width of [390, 1440]) {
		it(`keeps every act at the bar's 36px height, whole inside its zone and the bar, at ${width}`, async () => {
			const page = await at(width, false);
			const [bar] = await boxes(page, '[data-page-frame-bar]');
			const found = await acts(page);
			expect(found.map((act) => act.label)).toEqual(ACTS);
			for (const act of found) {
				expect(act.height, act.label).toBe(36);
				expect(act.cutBy, act.label).toEqual([]);
				expect(act.top, act.label).toBeGreaterThanOrEqual(bar!.top);
				expect(act.bottom, act.label).toBeLessThanOrEqual(bar!.bottom);
			}
			await page.close();
		});
	}
});
