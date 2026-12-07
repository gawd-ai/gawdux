// @vitest-environment node
/**
 * The bar's count leaves the bar no taller, measured in real Chromium:
 * PageCommandBarProgress ("3 of 5 devices done" over its track) in the
 * left zone beside two acts in the center. At or below the compact width
 * the bar stacked its zones, so the count took a line of its own above the
 * acts and the bar grew from 52px to 76px (60px to 84px on a touch
 * pointer). Now a count alone in the left zone shares the acts' line: the
 * bar is as tall with it as without it, at 390 and 360 with a mouse and on
 * a touch pointer, the count whole inside the bar and clear of the acts,
 * its words cut with an ellipsis only when the line cannot hold them (the
 * whole in its tooltip). At 1440 nothing changes.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, serverPage } from './support/geometry';
import Harness from './fixtures/CommandBarProgressHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

async function at(width: number, touch: boolean, props: Record<string, unknown>): Promise<Page> {
	const host = touch
		? ({
				newPage: async (options: object) =>
					(await browser.newContext({ ...options, hasTouch: true, isMobile: true })).newPage()
			} as unknown as Browser)
		: browser;
	return serverPage(host, Harness, width, props);
}

type Box = { left: number; right: number; top: number; bottom: number };

async function read(page: Page) {
	return page.evaluate(() => {
		const box = (element: Element): Box => {
			const { left, right, top, bottom } = element.getBoundingClientRect();
			return { left, right, top, bottom };
		};
		const bar = document.querySelector<HTMLElement>('[data-page-frame-bar]')!;
		const progress = bar.querySelector<HTMLElement>('[data-bar-progress]');
		const words = bar.querySelector<HTMLElement>('[data-bar-progress-words]');
		return {
			bar: box(bar),
			pageScrolls: document.documentElement.scrollWidth > document.documentElement.clientWidth,
			progress: progress ? box(progress) : null,
			words: words ? { ...box(words), cut: words.scrollWidth > words.clientWidth + 0.5 } : null,
			track: progress?.querySelector('[data-bar-progress-track]') ? box(progress.querySelector('[data-bar-progress-track]')!) : null,
			acts: [...bar.querySelectorAll('.cmd-bar-center > button')].map(box)
		};
	});
}

const overlaps = (a: Box, b: Box) =>
	a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;

describe.skipIf(GEOMETRY_SKIP !== null)("the bar's count beside the acts", () => {
	for (const width of [390, 360]) {
		for (const touch of [false, true]) {
			const pointer = touch ? 'a touch pointer' : 'a mouse';
			it(`leaves the bar no taller at ${width} with ${pointer}`, async () => {
				const bare = await at(width, touch, { count: false });
				const without = await read(bare);
				await (touch ? bare.context().close() : bare.close());
				const page = await at(width, touch, {});
				const got = await read(page);
				const height = got.bar.bottom - got.bar.top;
				expect(height, `${height}px with the count, ${without.bar.bottom - without.bar.top}px without`).toBeCloseTo(
					without.bar.bottom - without.bar.top,
					0
				);
				expect(got.pageScrolls).toBe(false);
				// The count is whole inside the bar, clear of every act, on the acts' line.
				const progress = got.progress!;
				expect(progress.left).toBeGreaterThanOrEqual(got.bar.left);
				expect(progress.top).toBeGreaterThanOrEqual(got.bar.top);
				expect(progress.bottom).toBeLessThanOrEqual(got.bar.bottom);
				for (const act of got.acts) {
					expect(overlaps(progress, act)).toBe(false);
					expect(act.right).toBeLessThanOrEqual(got.bar.right);
					expect(progress.top).toBeGreaterThanOrEqual(act.top - 0.5);
					expect(progress.bottom).toBeLessThanOrEqual(act.bottom + 0.5);
				}
				// Its words fit at these widths, and its track is as wide as they are.
				expect(got.words!.cut).toBe(false);
				expect(got.track!.right - got.track!.left).toBeCloseTo(got.words!.right - got.words!.left, 0);
				await (touch ? page.context().close() : page.close());
			}, 60_000);
		}
	}

	it('cuts longer words with an ellipsis before it grows the bar, at 360', async () => {
		const bare = await at(360, false, { count: false });
		const without = await read(bare);
		await bare.close();
		const page = await at(360, false, { words: '3 of 5 devices done · 1 held · 1 waiting for its window' });
		const got = await read(page);
		expect(got.bar.bottom - got.bar.top).toBeCloseTo(without.bar.bottom - without.bar.top, 0);
		expect(got.words!.cut).toBe(true);
		expect(got.progress!.right - got.progress!.left).toBeGreaterThanOrEqual(80 - 0.5);
		for (const act of got.acts) expect(overlaps(got.progress!, act)).toBe(false);
		await page.close();
	}, 60_000);

	it('keeps the bar as it was at 1440', async () => {
		const bare = await at(1440, false, { count: false });
		const without = await read(bare);
		await bare.close();
		const page = await at(1440, false, {});
		const got = await read(page);
		expect(got.bar.bottom - got.bar.top).toBeCloseTo(without.bar.bottom - without.bar.top, 0);
		expect(got.progress!.left - got.bar.left).toBeLessThan(24);
		await page.close();
	}, 60_000);
});
