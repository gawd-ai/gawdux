// @vitest-environment node
/**
 * A page on EditablePageScaffold's surface scrolls, measured in real
 * Chromium. The surface's panel (.page-fill) is sized to the frame and hides
 * what overflows it, so a body of stacked cards taller than the frame was
 * cut off at the command bar, with no scrollbar and nothing to say so: the
 * last cards could not be reached. The body is the page's one scroller: its
 * last card scrolls into view above the bar, and nothing around it scrolls
 * too. A body whose content fills the height and scrolls its own rows (a
 * list, a reader) does not scroll as well, so there is never a second bar.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, serverPage } from './support/geometry';
import Harness from './fixtures/ScaffoldScrollHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

/** Each box's scroll extent, and where the last card and the frame end after the body scrolls to its end. */
async function read(page: Page) {
	return page.evaluate(() => {
		const scroll = (selector: string) => {
			const element = document.querySelector<HTMLElement>(selector)!;
			return {
				overflow: element.scrollHeight - element.clientHeight,
				overflowY: getComputedStyle(element).overflowY
			};
		};
		const body = document.querySelector<HTMLElement>('.editable-page-body')!;
		body.scrollTop = body.scrollHeight;
		const last = document.querySelector('[data-card]:last-of-type')?.getBoundingClientRect();
		const frame = document.querySelector('.page-frame-surface')!.getBoundingClientRect();
		const bar = document.querySelector('.page-command-bar')?.getBoundingClientRect();
		return {
			body: scroll('.editable-page-body'),
			fill: scroll('.page-fill'),
			frame: scroll('.page-frame-surface'),
			rows: document.querySelector('[data-fill]') ? scroll('[data-fill]') : null,
			last: last ? { top: last.top, bottom: last.bottom } : null,
			frameBottom: frame.bottom,
			barTop: bar?.top ?? null
		};
	});
}

describe.skipIf(GEOMETRY_SKIP)("a page on the scaffold's surface", () => {
	for (const width of [1440, 390]) {
		it(`scrolls a body taller than the frame at ${width}, its last card reaching the bar`, async () => {
			const page = await serverPage(browser, Harness, width, { content: 'flow' });
			const got = await read(page);
			expect(got.body.overflowY).toBe('auto');
			expect(got.body.overflow).toBeGreaterThan(0);
			// One scroller: the panel and the frame around the body do not scroll.
			expect(got.fill.overflow).toBe(0);
			expect(got.frame.overflow).toBe(0);
			// Scrolled to its end, the last card stands whole inside the frame, above the bar.
			expect(got.barTop).not.toBeNull();
			expect(got.last!.bottom).toBeLessThanOrEqual(got.frameBottom + 0.5);
			expect(got.last!.bottom).toBeLessThanOrEqual(got.barTop! + 0.5);
			await page.close();
		}, 60_000);

		it(`draws no second scrollbar for content that fills the height at ${width}`, async () => {
			const page = await serverPage(browser, Harness, width, { content: 'fill' });
			const got = await read(page);
			expect(got.body.overflow).toBe(0);
			expect(got.fill.overflow).toBe(0);
			expect(got.frame.overflow).toBe(0);
			expect(got.rows!.overflow).toBeGreaterThan(0);
			await page.close();
		}, 60_000);
	}
});
