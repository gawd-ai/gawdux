// @vitest-environment node
/**
 * TimeField drawn in real Chromium, light and dark: the house's input
 * (`.form-input`), the same surface, edge, ink and corners as a plain
 * house input beside it, as wide as "HH:MM" needs, its value on the
 * 24-hour clock as typed and stepped (never a locale's "06:00 AM"), 36px
 * tall with a mouse like every house input, a 44px target on a touch
 * pointer, and its message under it once text that is not a time is left.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import Harness from './fixtures/TimeFieldHarness.svelte';

const FIXTURE = 'tests/fixtures/TimeFieldHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

async function at(width: number, touch: boolean, dark = false, props: Record<string, unknown> = {}): Promise<Page> {
	const host = touch
		? ({
				newPage: async (options: object) =>
					(await browser.newContext({ ...options, hasTouch: true, isMobile: true })).newPage()
			} as unknown as Browser)
		: browser;
	const page = await livePage(host, Harness, FIXTURE, width, props, dark);
	expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(touch);
	return page;
}

async function look(page: Page, selector: string) {
	return page.$eval(selector, (input) => {
		const style = getComputedStyle(input);
		const r = input.getBoundingClientRect();
		return {
			width: r.width,
			height: r.height,
			surface: style.backgroundColor,
			edge: style.borderTopColor,
			ink: style.color,
			corner: style.borderTopLeftRadius,
			text: (input as HTMLInputElement).value,
			fits: (input as HTMLInputElement).scrollWidth <= (input as HTMLInputElement).clientWidth
		};
	});
}

describe.skipIf(GEOMETRY_SKIP !== null)('TimeField', () => {
	for (const dark of [false, true]) {
		const theme = dark ? 'dark' : 'light';
		it(`draws the house input, 36px tall with a mouse, at 1440, ${theme}`, async () => {
			const page = await at(1440, false, dark, { initial: '20:00' });
			const time = await look(page, '#opens');
			const plain = await look(page, '#plain');
			expect(time.text).toBe('20:00');
			expect(time.fits).toBe(true);
			expect(time.height).toBeCloseTo(36, 0);
			expect([time.surface, time.edge, time.ink, time.corner]).toEqual([plain.surface, plain.edge, plain.ink, plain.corner]);
			expect(time.width).toBeLessThan(plain.width);
			await page.close();
		}, 60_000);

		it(`is a 44px target on a touch pointer at 390, ${theme}`, async () => {
			const page = await at(390, true, dark, { initial: '06:00' });
			const time = await look(page, '#opens');
			expect(time.height).toBeGreaterThanOrEqual(44 - 0.5);
			expect(time.fits).toBe(true);
			await page.context().close();
		}, 60_000);
	}

	it('reads typed and stepped times on the 24-hour clock, and says when text is not a time', async () => {
		const page = await at(390, false, false, { initial: '' });
		await page.click('#opens');
		await page.keyboard.type('1830');
		await page.keyboard.press('Tab');
		expect((await look(page, '#opens')).text).toBe('18:30');
		expect(await page.textContent('[data-value]')).toBe('18:30');
		await page.click('#opens');
		await page.keyboard.press('End');
		await page.keyboard.press('ArrowUp');
		expect((await look(page, '#opens')).text).toBe('18:31');
		await page.keyboard.press('Home');
		await page.keyboard.press('ArrowUp');
		expect((await look(page, '#opens')).text).toBe('19:31');

		await page.fill('#opens', '7pm');
		await page.$eval('#opens', (input) => (input as HTMLInputElement).blur());
		const message = await page.$eval('[role="alert"]', (alert) => {
			const r = alert.getBoundingClientRect();
			const icon = alert.querySelector('svg')!.getBoundingClientRect();
			return {
				text: alert.textContent?.trim(),
				top: r.top,
				height: r.height,
				color: getComputedStyle(alert).color,
				icon: [icon.width, icon.height]
			};
		});
		const field = await page.$eval('#opens', (input) => ({
			bottom: input.getBoundingClientRect().bottom,
			edge: getComputedStyle(input).borderTopColor,
			surface: getComputedStyle(input).backgroundColor,
			invalid: input.getAttribute('aria-invalid')
		}));
		expect(message.text).toBe('Enter a time from 00:00 to 23:59.');
		expect(message.top).toBeGreaterThanOrEqual(field.bottom);
		expect(message.icon).toEqual([14, 14]);
		expect(message.height).toBeLessThanOrEqual(40);
		expect(field.invalid).toBe('true');
		// Drawn invalid as FormField draws a field: a red edge on a red tint, with the error's ink.
		expect(field.edge).toBe('rgb(248, 113, 113)');
		expect(field.surface).toBe('rgb(254, 242, 242)');
		const errorInk = await page.evaluate(() => {
			const probe = document.body.appendChild(document.createElement('span'));
			probe.style.color = 'var(--gawdux-text-error)';
			return getComputedStyle(probe).color;
		});
		expect(message.color).toBe(errorInk);
		expect(await page.textContent('[data-value]')).toBe('');
		await page.close();
	}, 60_000);
});
