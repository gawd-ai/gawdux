// @vitest-environment node
/**
 * A ledger row wraps between its parts, never inside one, measured in real
 * Chromium. Only the moment was kept whole, so in a narrow column a mark
 * broke across lines ("Also corrected this" over "record", "Signed after
 * the correction is" over "submitted"). Every part that fits on a line now
 * moves to the next line whole; a part longer than a whole line still wraps
 * inside the column rather than overflowing it (at 240 px, the second mark).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, serverPage } from './support/geometry';
import Harness from './fixtures/LedgerWrapHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

describe.skipIf(GEOMETRY_SKIP)('a ledger row in a narrow column', () => {
	for (const width of [240, 300, 360]) {
		it(`keeps each part on one line at ${width} px, and nothing leaves the column`, async () => {
			const page = await serverPage(browser, Harness, 1440, { width });
			const got = await page.evaluate(() => {
				const row = document.querySelector<HTMLElement>('[data-ledger-row]')!;
				const column = row.closest('div')!.getBoundingClientRect();
				const range = document.createRange();
				return {
					rowLines: (() => {
						range.selectNodeContents(row);
						return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
					})(),
					overflow: row.scrollWidth - row.clientWidth,
					parts: [...row.querySelectorAll<HTMLElement>('[data-ledger-part]')].map((part) => {
						range.selectNodeContents(part);
						const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
						const box = part.getBoundingClientRect();
						// The part's width on one line, to tell a part that fits from one longer than a line.
						const probe = part.cloneNode(true) as HTMLElement;
						probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;display:inline';
						row.appendChild(probe);
						const natural = probe.getBoundingClientRect().width;
						probe.remove();
						return {
							text: part.textContent ?? '',
							lines,
							fits: natural <= column.width,
							right: box.right,
							columnRight: column.right
						};
					})
				};
			});
			// The row does wrap at these widths, so the test measures a wrap.
			expect(got.rowLines).toBeGreaterThan(1);
			expect(got.overflow).toBe(0);
			// The row really has a part that fits only on a line of its own.
			expect(got.parts.some((part) => part.fits)).toBe(true);
			for (const part of got.parts) {
				if (part.fits) expect(`${part.text}: ${part.lines} line(s)`).toBe(`${part.text}: 1 line(s)`);
				expect(part.right).toBeLessThanOrEqual(part.columnRight + 0.5);
			}
		});
	}
});
