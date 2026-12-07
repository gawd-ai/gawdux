// @vitest-environment node
/**
 * A decision out of the bar aligns its words as they are meant, measured in
 * real Chromium at 1440 and 390. The drawer (`.page-command-drawer`) centred
 * everything it held, so a form drawer's field label and the line under its
 * field stood centred over a select that runs the form's width from its
 * left edge. Now what a drawer holds starts at its start edge (a label, a
 * field, a line under it, a host's own form), and only the decision's own
 * words stay centred, as every bar decision's: its title, its message, its
 * code and its error (`.page-command-drawer-title`, `-message`, `-code`,
 * `-error`), in a confirmation as in a form drawer.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import Harness from './fixtures/CommandDrawerAlignHarness.svelte';

const FIXTURE = 'tests/fixtures/CommandDrawerAlignHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

/** Where an element's words are drawn: the box of its text, not of its block. */
async function words(page: Page, selector: string) {
	return page.$eval(selector, (element) => {
		const range = document.createRange();
		range.selectNodeContents(element);
		const r = range.getBoundingClientRect();
		const box = element.getBoundingClientRect();
		return { left: r.left, right: r.right, middle: (r.left + r.right) / 2, block: { left: box.left, right: box.right, middle: (box.left + box.right) / 2 } };
	});
}

async function box(page: Page, selector: string) {
	return page.$eval(selector, (element) => {
		const r = element.getBoundingClientRect();
		return { left: r.left, right: r.right, middle: (r.left + r.right) / 2 };
	});
}

describe.skipIf(GEOMETRY_SKIP !== null)('a decision out of the bar', () => {
	for (const width of [1440, 390]) {
		it(`starts a form drawer's label and line at its field's edge and centres its title at ${width}`, async () => {
			const page = await livePage(browser, Harness, FIXTURE, width, { kind: 'form' });
			const select = await box(page, '[data-select]');
			const label = await words(page, '[data-label]');
			const caption = await words(page, '[data-caption]');
			expect(Math.abs(label.left - select.left), `label at ${label.left}, field at ${select.left}`).toBeLessThanOrEqual(1);
			expect(Math.abs(caption.left - select.left), `line at ${caption.left}, field at ${select.left}`).toBeLessThanOrEqual(1);
			const drawer = await box(page, '.page-command-drawer');
			const title = await words(page, '[data-title]');
			expect(Math.abs(title.middle - drawer.middle)).toBeLessThanOrEqual(1);
			await page.close();
		}, 60_000);

		it(`centres a confirmation's title, message, code and error at ${width}`, async () => {
			const page = await livePage(browser, Harness, FIXTURE, width, { kind: 'confirm' });
			const drawer = await box(page, '.page-command-drawer');
			for (const selector of ['.page-command-drawer-title', '.page-command-drawer-message', '.page-command-drawer-error']) {
				const text = await words(page, selector);
				expect(Math.abs(text.middle - drawer.middle), `${selector} at ${text.middle}, drawer at ${drawer.middle}`).toBeLessThanOrEqual(1);
			}
			const code = await box(page, '.page-command-drawer-code');
			expect(Math.abs(code.middle - drawer.middle)).toBeLessThanOrEqual(1);
			expect(code.right - code.left).toBeLessThan(drawer.right - drawer.left - 100);
			await page.close();
		}, 60_000);
	}
});
