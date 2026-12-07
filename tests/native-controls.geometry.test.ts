// @vitest-environment node
/**
 * Native checkboxes and radios take the theme and the house blue, measured
 * in real Chromium on a card, light and dark: plain ones and flowbite's
 * Checkbox and Radio, which draw the native control (the house loads no
 * forms plugin). In dark they drew light, a white box on a dark card,
 * because nothing told the browser the page was dark; checked, they drew
 * Chromium's own blue in both themes, not the house's. Now tokens.css
 * ("Native choice controls") gives every native checkbox and radio the
 * house's control accent (`--gawdux-control-accent`, blue-600, blue-500 in
 * dark) and, in dark, the dark colour scheme.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, serverPage } from './support/geometry';
import { distance, luminance, pixelAt, type Rgb } from './support/pixels';
import Harness from './fixtures/NativeControlsHarness.svelte';

const HOUSE_BLUE: Record<'light' | 'dark', Rgb> = { light: [37, 99, 235], dark: [59, 130, 246] };

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

async function controls(page: Page) {
	return page.$$eval('input[data-native]', (inputs) =>
		inputs.map((input) => {
			const style = getComputedStyle(input);
			const r = input.getBoundingClientRect();
			return {
				name: input.getAttribute('data-native')!,
				accent: style.accentColor,
				scheme: style.colorScheme,
				box: { left: r.left, top: r.top, width: r.width, height: r.height }
			};
		})
	);
}

describe.skipIf(GEOMETRY_SKIP !== null)('native checkboxes and radios on a card', () => {
	for (const theme of ['light', 'dark'] as const) {
		it(`take the house blue and the ${theme} scheme`, async () => {
			const page = await serverPage(browser, Harness, 390, {}, theme === 'dark');
			const blue = HOUSE_BLUE[theme];
			const got = await controls(page);
			expect(got.map((control) => control.name)).toEqual([
				'checkbox-off',
				'checkbox-on',
				'radio-off',
				'radio-on',
				'flowbite-checkbox',
				'flowbite-radio'
			]);
			for (const control of got) {
				expect(control.accent, control.name).toBe(`rgb(${blue.join(', ')})`);
				expect(control.scheme, control.name).toBe(theme === 'dark' ? 'dark' : 'normal');
			}
			const at = (name: string) => got.find((control) => control.name === name)!.box;

			// A checked box is filled with the house blue (its top left, clear of the tick).
			for (const name of ['checkbox-on', 'flowbite-checkbox']) {
				const box = at(name);
				const fill = await pixelAt(page, box.left + box.width * 0.25, box.top + box.height * 0.2);
				expect(distance(fill, blue), `${name} filled ${fill}`).toBeLessThanOrEqual(16);
			}
			// A checked radio's dot is the house blue.
			for (const name of ['radio-on', 'flowbite-radio']) {
				const box = at(name);
				const dot = await pixelAt(page, box.left + box.width / 2, box.top + box.height / 2);
				expect(distance(dot, blue), `${name} dot ${dot}`).toBeLessThanOrEqual(16);
			}
			// An empty box is drawn in the theme: light in light, dark in dark.
			for (const name of ['checkbox-off', 'radio-off']) {
				const box = at(name);
				const inside = await pixelAt(page, box.left + box.width / 2, box.top + box.height / 2);
				if (theme === 'dark') expect(luminance(inside), `${name} inside ${inside}`).toBeLessThan(0.1);
				else expect(luminance(inside), `${name} inside ${inside}`).toBeGreaterThan(0.8);
			}
			await page.close();
		}, 60_000);
	}
});
