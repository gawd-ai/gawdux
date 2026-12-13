// @vitest-environment node
/**
 * A list's standing notice drawn compact (`ListSurface`'s `noticeCompact`),
 * measured in real Chromium at 390 and 1440, light and dark: the notice
 * stays in the one strip under the toolbar, above the register, in its
 * tone's tint, its words whole; compact, it is a meta line's type (12px on
 * a 16px line) with the house's 16px icon, and the register's first card
 * stands higher. At 390 the full band drew this two-line notice in a 55px
 * strip, compact 45px; at 1440 45px, compact 33px.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import Harness from './fixtures/ListNoticeHarness.svelte';

const FIXTURE = 'tests/fixtures/ListNoticeHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

async function read(page: Page) {
	return page.evaluate(() => {
		const strip = document.querySelector<HTMLElement>('.surface-feedback')!;
		const band = strip.querySelector<HTMLElement>('.page-feedback-card')!;
		const message = band.querySelector<HTMLElement>('.page-feedback-message')!;
		const icon = band.querySelector<SVGElement>('.page-feedback-icon svg')!.getBoundingClientRect();
		const scroller = document.querySelector<HTMLElement>('.list-table-scroll')!;
		const s = strip.getBoundingClientRect();
		return {
			height: s.height,
			bottom: s.bottom,
			listTop: scroller.getBoundingClientRect().top,
			firstRow: scroller.querySelector('tbody > tr')!.getBoundingClientRect().top,
			font: [getComputedStyle(message).fontSize, getComputedStyle(message).lineHeight],
			icon: [icon.width, icon.height],
			tint: getComputedStyle(band).backgroundColor,
			text: message.textContent?.trim(),
			whole: message.scrollWidth <= message.clientWidth + 0.5
		};
	});
}

describe.skipIf(GEOMETRY_SKIP !== null)("a list's notice drawn compact", () => {
	for (const width of [390, 1440]) {
		for (const dark of [false, true]) {
			const theme = dark ? 'dark' : 'light';
			it(`stays in the strip above the register, shorter, at ${width}, ${theme}`, async () => {
				const full = await livePage(browser, Harness, FIXTURE, width, { compact: false }, dark);
				const tight = await livePage(browser, Harness, FIXTURE, width, { compact: true }, dark);
				const [before, after] = [await read(full), await read(tight)];
				// The one strip, directly above the register.
				expect(after.listTop).toBeGreaterThanOrEqual(after.bottom - 0.5);
				expect(after.text).toBe(before.text);
				expect(after.whole).toBe(true);
				expect(after.tint).toBe(before.tint);
				// A meta line's type and the house icon.
				expect(after.font).toEqual(['12px', '16px']);
				expect(after.icon).toEqual([16, 16]);
				expect(before.font).toEqual(['14px', expect.any(String)]);
				// Shorter, and the register's first row stands higher by as much.
				expect(after.height).toBeLessThan(before.height);
				expect(after.firstRow).toBeLessThan(before.firstRow);
				if (width === 390) expect(after.height).toBeLessThanOrEqual(45);
				await full.close();
				await tight.close();
			}, 60_000);
		}
	}
});
