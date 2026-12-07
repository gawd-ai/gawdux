// @vitest-environment node
/**
 * flowbite's Toggle on a card, measured in real Chromium, light and dark.
 * - Its state reads at WCAG 1.4.11's 3:1: off, its track stands 3:1 or more
 *   from the card and its knob 3:1 or more from the track; on, the knob
 *   stands 3:1 or more from the track. Off in light it was a gray-200 track
 *   and a white knob on a white card, about 1.2:1, so the knob could not be
 *   told from the card. The house's token now draws the off track
 *   (`--gawdux-toggle-track-off`).
 * - Its focus ring shows for the keyboard only: a press on the switch
 *   focused its checkbox and drew flowbite's ring (`peer-focus`, every
 *   focus); now a focus the keyboard did not make draws none.
 * Both are tokens.css rules keyed on the Toggle's markup ("flowbite's
 * Toggle"), so every host's Toggle takes them with no change of its own.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, serverPage } from './support/geometry';
import { contrast, pixelAt } from './support/pixels';
import Harness from './fixtures/NativeControlsHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

/** A toggle's track as drawn. */
async function track(page: Page, which: 'off' | 'on') {
	return page.$eval(`input[data-toggle="${which}"]`, (input) => {
		const span = input.nextElementSibling as HTMLElement;
		const r = span.getBoundingClientRect();
		return {
			left: r.left,
			right: r.right,
			middle: r.top + r.height / 2,
			ring: getComputedStyle(span).boxShadow
		};
	});
}

/** A box shadow that draws a ring: a spread above zero in a colour that shows. */
function drawsRing(shadow: string): boolean {
	if (shadow === 'none') return false;
	return shadow
		.split(/,(?![^(]*\))/)
		.some((layer) => !/rgba\([^)]*,\s*0\)/.test(layer) && /\b0px 0px 0px [1-9]/.test(layer));
}

describe.skipIf(GEOMETRY_SKIP !== null)("flowbite's Toggle on a card", () => {
	for (const theme of ['light', 'dark'] as const) {
		it(`reads its state at 3:1 or more, ${theme}`, async () => {
			const page = await serverPage(browser, Harness, 390, {}, theme === 'dark');
			const off = await track(page, 'off');
			const card = await pixelAt(page, off.left - 6, off.middle);
			const offTrack = await pixelAt(page, off.right - 5, off.middle);
			const offKnob = await pixelAt(page, off.left + 12, off.middle);
			expect(contrast(offTrack, card), `off track ${offTrack} on card ${card}`).toBeGreaterThanOrEqual(3);
			expect(contrast(offKnob, offTrack), `off knob ${offKnob} on track ${offTrack}`).toBeGreaterThanOrEqual(3);

			const on = await track(page, 'on');
			const onTrack = await pixelAt(page, on.left + 5, on.middle);
			const onKnob = await pixelAt(page, on.right - 12, on.middle);
			expect(contrast(onKnob, onTrack), `on knob ${onKnob} on track ${onTrack}`).toBeGreaterThanOrEqual(3);
			await page.close();
		}, 60_000);
	}

	it('draws its focus ring for the keyboard only', async () => {
		const page = await serverPage(browser, Harness, 390);
		expect(drawsRing((await track(page, 'off')).ring)).toBe(false);

		// A press on the switch focuses its checkbox and turns it on: no ring.
		const off = await track(page, 'off');
		await page.mouse.click(off.left + 10, off.middle);
		expect(await page.$eval('input[data-toggle="off"]', (input) => [document.activeElement === input, (input as HTMLInputElement).checked])).toEqual([true, true]);
		expect(drawsRing((await track(page, 'off')).ring), 'a ring after a press').toBe(false);

		// The keyboard's focus draws it.
		await page.focus('a[data-before-toggles]');
		await page.keyboard.press('Tab');
		expect(await page.$eval('input[data-toggle="off"]', (input) => document.activeElement === input)).toBe(true);
		expect(drawsRing((await track(page, 'off')).ring), 'a ring for the keyboard').toBe(true);
		await page.close();
	}, 60_000);
});
