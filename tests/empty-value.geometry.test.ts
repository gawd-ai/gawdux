// @vitest-environment node
/**
 * An empty value drawn the house's one way (EmptyValue,
 * `.gawdux-empty-value`), measured in real Chromium at 390, light and dark.
 * A host drew its placeholder (a dash) in full ink, and in a readout's
 * monospace face the dash glyph is narrower and sits low, so an empty cell
 * of a phone card read as an underscore. EmptyValue draws the mark in the
 * muted ink of an empty value, one em wide, at the middle of the text's
 * x-height, in the body's face and the monospace face alike, at 12, 14 and
 * 16px and in a phone card's cell; the glyph itself is not painted, only
 * kept for a copy and a screen reader. ReadonlyField draws its missing
 * value the same way when it is a lone mark, and words as words.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import { distance, pixelAt } from './support/pixels';
import Harness from './fixtures/EmptyValueHarness.svelte';

const FIXTURE = 'tests/fixtures/EmptyValueHarness.svelte';
const INK = { light: 'rgb(209, 213, 219)', dark: 'rgb(75, 85, 99)' };

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

/** Each line's mark, the middle of its x-height and its size. */
async function marks(page: Page) {
	return page.$$eval('[data-line]', (lines) =>
		lines.map((line) => {
			const mark = line.querySelector<HTMLElement>('.gawdux-empty-value')!;
			const probe = line.querySelector<HTMLElement>('[data-probe]')!;
			const style = getComputedStyle(mark);
			const context = document.createElement('canvas').getContext('2d')!;
			context.font = style.font;
			const xHeight = context.measureText('x').actualBoundingBoxAscent;
			const baseline = probe.getBoundingClientRect().bottom;
			const r = mark.getBoundingClientRect();
			return {
				line: line.getAttribute('data-line')!,
				family: style.fontFamily,
				size: Number.parseFloat(style.fontSize),
				text: mark.textContent,
				textInk: style.color,
				rule: style.backgroundImage,
				box: { left: r.left, right: r.right, top: r.top, bottom: r.bottom },
				middle: (r.top + r.bottom) / 2,
				xMiddle: baseline - xHeight / 2
			};
		})
	);
}

describe.skipIf(GEOMETRY_SKIP !== null)('an empty value', () => {
	for (const theme of ['light', 'dark'] as const) {
		it(`sits muted at the middle of the text, one em wide, in both faces, ${theme}`, async () => {
			const page = await livePage(browser, Harness, FIXTURE, 390, {}, theme === 'dark');
			const got = await marks(page);
			expect(got.map((mark) => mark.line)).toEqual(['sans-12', 'sans-14', 'sans-16', 'mono-12', 'mono-14', 'mono-16', 'cell']);
			expect(got.find((mark) => mark.line === 'mono-14')!.family).toMatch(/mono/i);
			expect(got.find((mark) => mark.line === 'sans-14')!.family).not.toMatch(/mono/i);
			for (const mark of got) {
				expect(mark.text).toBe('\u2014');
				// Only the rule is painted, in the muted ink.
				expect(mark.textInk, mark.line).toBe('rgba(0, 0, 0, 0)');
				expect(mark.rule, mark.line).toContain(INK[theme]);
				expect(Math.abs(mark.middle - mark.xMiddle), `${mark.line}: the rule at ${mark.middle}, the x-height's middle at ${mark.xMiddle}`).toBeLessThanOrEqual(0.75);
				expect(mark.box.right - mark.box.left, mark.line).toBeCloseTo(mark.size, 0);
			}
			// The same width in the two faces at a size.
			for (const size of [12, 14, 16]) {
				const sans = got.find((mark) => mark.line === `sans-${size}`)!;
				const mono = got.find((mark) => mark.line === `mono-${size}`)!;
				expect(mono.box.right - mono.box.left).toBeCloseTo(sans.box.right - sans.box.left, 1);
			}
			// Drawn: a rule at the middle, nothing of the glyph above or below it.
			for (const mark of got) {
				const x = (mark.box.left + mark.box.right) / 2;
				const ground = await pixelAt(page, mark.box.right + 6, mark.middle);
				const rows = await Promise.all([-1, 0, 1].map((dy) => pixelAt(page, x, mark.middle + dy)));
				expect(Math.max(...rows.map((pixel) => distance(pixel, ground))), `${mark.line}: a rule drawn`).toBeGreaterThanOrEqual(8);
				for (const dy of [-4, 4]) {
					expect(distance(await pixelAt(page, x, mark.middle + dy), ground), `${mark.line}: nothing ${dy}px off the rule`).toBeLessThanOrEqual(3);
				}
			}
			await page.close();
		}, 60_000);
	}

	it("draws ReadonlyField's missing value as the empty value when it is a lone mark, and words as words", async () => {
		const page = await livePage(browser, Harness, FIXTURE, 390);
		const fields = await page.$$eval('.readonly-value', (values) =>
			values.map((value) => ({ text: value.textContent?.trim(), empty: value.querySelector('.gawdux-empty-value') !== null }))
		);
		expect(fields).toEqual([
			{ text: '-', empty: true },
			{ text: 'Not set', empty: false }
		]);
		await page.close();
	}, 60_000);
});
