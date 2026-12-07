// @vitest-environment node
/**
 * The focus on a positioned control in a tab panel scrolls the panel, never
 * the page's tab shell, measured in real Chromium at 1440 and 390: a tab
 * taller than the panel ends with flowbite's Toggle, whose checkbox is
 * `sr-only` (absolutely positioned) in a label that is not positioned. The
 * checkbox was placed against PageTabs' shell (positioned, clipping with
 * overflow hidden), outside the panel's scroller: the panel never scrolled
 * it into view, and the focus scrolled the shell instead, carrying the tab
 * strip out of the page. Now the panel is the box a control in it is placed
 * against, so the panel scrolls to the control, and the shell clips without
 * being a scroller, so nothing scrolls it.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import Harness from './fixtures/PageTabsFocusHarness.svelte';

const FIXTURE = 'tests/fixtures/PageTabsFocusHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

/** The shell, the frame's surface, the strip, the panel and the toggle's track as drawn. */
async function read(page: Page) {
	return page.evaluate(() => {
		const shell = document.querySelector<HTMLElement>('.gawdux-page-tabs')!;
		const surface = document.querySelector<HTMLElement>('.page-frame-surface')!;
		const strip = shell.querySelector<HTMLElement>('.page-tabs-list')!;
		const panel = shell.querySelector<HTMLElement>('[role="tabpanel"]')!;
		const input = document.querySelector<HTMLInputElement>('input[data-toggle]')!;
		const track = input.nextElementSibling!.getBoundingClientRect();
		const view = panel.getBoundingClientRect();
		return {
			focused: document.activeElement === input,
			shell: { top: shell.scrollTop, left: shell.scrollLeft },
			surface: surface.scrollTop,
			strip: strip.getBoundingClientRect().top,
			panel: { scrollTop: panel.scrollTop, top: view.top, bottom: view.bottom },
			track: { top: track.top, bottom: track.bottom }
		};
	});
}

async function settle(page: Page) {
	await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

describe.skipIf(GEOMETRY_SKIP !== null)('the focus on a positioned control in a tab panel', () => {
	for (const width of [1440, 390]) {
		for (const how of ['the keyboard', 'a script'] as const) {
			it(`scrolls the panel to the toggle and never the shell at ${width}, focused by ${how}`, async () => {
				const page = await livePage(browser, Harness, FIXTURE, width);
				const before = await read(page);
				expect(before.track.top, 'the toggle starts below the fold').toBeGreaterThan(before.panel.bottom);
				if (how === 'the keyboard') {
					await page.focus('a[data-first]');
					await page.keyboard.press('Tab');
				} else {
					await page.focus('input[data-toggle]');
				}
				await settle(page);
				const after = await read(page);
				expect(after.focused).toBe(true);
				// Nothing scrolls the shell or the frame: the strip stays where it was.
				expect(after.shell).toEqual({ top: 0, left: 0 });
				expect(after.surface).toBe(0);
				expect(after.strip).toBe(before.strip);
				// The panel scrolled the toggle into its view.
				expect(after.panel.scrollTop).toBeGreaterThan(0);
				expect(after.track.top).toBeGreaterThanOrEqual(after.panel.top - 0.5);
				expect(after.track.bottom).toBeLessThanOrEqual(after.panel.bottom + 0.5);
				await page.close();
			}, 60_000);
		}
	}
});
