// @vitest-environment node
/**
 * DateField drawn in real Chromium, light and dark: the house's input
 * (`.form-input`), the same surface, edge, ink and corners as a plain house
 * input beside it, wide enough for "YYYY-MM-DD" and its calendar button,
 * 36px tall with a mouse like every house input and a 44px target on a
 * touch pointer; the calendar button inside the field's end, a 44px target
 * at or below the compact width; the browser's own date input behind it
 * drawn as nothing. Typed dates read as the house writes them (never a
 * locale's "mm/dd/yyyy"). With `fill` it spans its container as the
 * `w-full` controls of a filter panel's grid do, its button at the end.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import Harness from './fixtures/DateFieldHarness.svelte';
import FillHarness from './fixtures/DateFieldFillHarness.svelte';

const FIXTURE = 'tests/fixtures/DateFieldHarness.svelte';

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

async function look(page: Page) {
	return page.evaluate(() => {
		const read = (input: HTMLInputElement) => {
			const style = getComputedStyle(input);
			const r = input.getBoundingClientRect();
			return {
				left: r.left,
				right: r.right,
				top: r.top,
				bottom: r.bottom,
				width: r.width,
				height: r.height,
				surface: style.backgroundColor,
				edge: style.borderTopColor,
				ink: style.color,
				corner: style.borderTopLeftRadius,
				text: input.value,
				// The text's room ends where the button starts.
				room: input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
			};
		};
		const date = document.querySelector<HTMLInputElement>('#due')!;
		const button = document.querySelector<HTMLButtonElement>('button[aria-label="Choose a date"]')!;
		const picker = document.querySelector<HTMLInputElement>('input[type="date"]')!;
		const b = button.getBoundingClientRect();
		const p = picker.getBoundingClientRect();
		// The widest the field's text is: the placeholder's shape, or the date shown.
		const probe = document.body.appendChild(document.createElement('span'));
		const style = getComputedStyle(date);
		probe.style.font = style.font;
		probe.style.fontVariantNumeric = style.fontVariantNumeric;
		probe.style.whiteSpace = 'pre';
		probe.textContent = 'YYYY-MM-DD';
		const shape = probe.getBoundingClientRect().width;
		probe.textContent = '2026-12-05';
		const figures = probe.getBoundingClientRect().width;
		probe.remove();
		// The button's hit area: the point above its middle the target reaches.
		const middle = b.left + b.width / 2;
		const hits = (y: number) => {
			const hit = document.elementFromPoint(middle, y);
			return hit === button || button.contains(hit);
		};
		let top = b.top + b.height / 2;
		while (hits(top - 1)) top -= 1;
		let bottom = b.top + b.height / 2;
		while (hits(bottom + 1)) bottom += 1;
		return {
			date: read(date),
			plain: read(document.querySelector<HTMLInputElement>('#plain')!),
			button: { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: b.width, height: b.height, target: bottom - top + 1 },
			picker: { width: p.width, height: p.height, opacity: getComputedStyle(picker).opacity, pointer: getComputedStyle(picker).pointerEvents },
			shape,
			figures
		};
	});
}

describe.skipIf(GEOMETRY_SKIP !== null)('DateField', () => {
	for (const dark of [false, true]) {
		const theme = dark ? 'dark' : 'light';
		it(`draws the house input, 36px tall with a mouse, its button inside its end, at 1440, ${theme}`, async () => {
			const page = await at(1440, false, dark, { initial: '2026-12-05' });
			const { date, plain, button, picker, shape, figures } = await look(page);
			expect(date.text).toBe('2026-12-05');
			expect(date.height).toBeCloseTo(36, 0);
			expect([date.surface, date.edge, date.ink, date.corner]).toEqual([plain.surface, plain.edge, plain.ink, plain.corner]);
			expect(date.room).toBeGreaterThanOrEqual(Math.max(shape, figures));
			expect(date.width).toBeLessThan(plain.width);
			// The button stands inside the field's end, the field's height.
			expect(button.right).toBeLessThanOrEqual(date.right + 0.5);
			expect(button.top).toBeGreaterThanOrEqual(date.top - 0.5);
			expect(button.bottom).toBeLessThanOrEqual(date.bottom + 0.5);
			expect(button.width).toBeCloseTo(36, 0);
			// The browser's date input is drawn as nothing.
			expect(picker.width).toBeLessThanOrEqual(1);
			expect(picker.height).toBeLessThanOrEqual(1);
			expect([picker.opacity, picker.pointer]).toEqual(['0', 'none']);
			await page.close();
		}, 60_000);

		it(`is a 44px target with its button at 390, a mouse and a touch pointer, ${theme}`, async () => {
			for (const touch of [false, true]) {
				const page = await at(390, touch, dark, { initial: '2026-12-05' });
				const { date, button, shape, figures } = await look(page);
				expect(date.height).toBeCloseTo(touch ? 44 : 36, 0);
				expect(date.room, `${touch ? 'touch' : 'mouse'}: the date fits beside the button`).toBeGreaterThanOrEqual(Math.max(shape, figures));
				expect(button.width).toBeGreaterThanOrEqual(44 - 0.5);
				expect(button.target, `${touch ? 'touch' : 'mouse'}: the button's target is 44px tall`).toBeGreaterThanOrEqual(44 - 1);
				expect(button.right).toBeLessThanOrEqual(date.right + 0.5);
				await page.context().close();
			}
		}, 60_000);
	}

	it('reads typed dates as the house writes them, and says when text is not one', async () => {
		const page = await at(390, false, false, { initial: '' });
		await page.click('#due');
		await page.keyboard.type('2026/7/4');
		await page.keyboard.press('Tab');
		expect(await page.inputValue('#due')).toBe('2026-07-04');
		expect(await page.textContent('[data-value]')).toBe('2026-07-04');
		expect(await page.textContent('[data-changes]')).toBe('2026-07-04');

		await page.fill('#due', '07/04/2026');
		await page.$eval('#due', (input) => (input as HTMLInputElement).blur());
		const message = await page.$eval('[role="alert"]', (alert) => {
			const r = alert.getBoundingClientRect();
			const icon = alert.querySelector('svg')!.getBoundingClientRect();
			return { text: alert.textContent?.trim(), top: r.top, color: getComputedStyle(alert).color, icon: [icon.width, icon.height] };
		});
		const field = await page.$eval('#due', (input) => ({
			bottom: input.getBoundingClientRect().bottom,
			edge: getComputedStyle(input).borderTopColor,
			surface: getComputedStyle(input).backgroundColor
		}));
		expect(message.text).toBe('Enter a date as YYYY-MM-DD.');
		expect(message.top).toBeGreaterThanOrEqual(field.bottom);
		expect(message.icon).toEqual([14, 14]);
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

	it('opens the browser picker from the button and writes the day chosen back', async () => {
		const page = await at(1440, false, false, { initial: '2026-12-05' });
		// The popup itself is the browser's; what is ours is the call and the write-back.
		await page.evaluate(() => {
			const picker = document.querySelector<HTMLInputElement>('input[type="date"]')!;
			(window as unknown as { opened: string[] }).opened = [];
			picker.showPicker = function () {
				(window as unknown as { opened: string[] }).opened.push(this.value);
			};
		});
		await page.click('button[aria-label="Choose a date"]');
		expect(await page.evaluate(() => (window as unknown as { opened: string[] }).opened)).toEqual(['2026-12-05']);
		await page.$eval('input[type="date"]', (picker) => {
			(picker as HTMLInputElement).value = '2026-12-24';
			picker.dispatchEvent(new Event('change', { bubbles: true }));
		});
		expect(await page.inputValue('#due')).toBe('2026-12-24');
		expect(await page.textContent('[data-value]')).toBe('2026-12-24');
		expect(await page.evaluate(() => document.activeElement?.id)).toBe('due');
		await page.close();
	}, 60_000);
});

describe.skipIf(GEOMETRY_SKIP !== null)('DateField in a form, in Chromium', () => {
	it("is checked by the form on its text, never on the hidden picker's stale value", async () => {
		const page = await livePage(browser, Harness, FIXTURE, 1440, { initial: '', required: true });
		const check = () =>
			page.evaluate(() => {
				const form = document.querySelector<HTMLFormElement>('[data-form]')!;
				const input = document.querySelector<HTMLInputElement>('#due')!;
				return { valid: form.checkValidity(), message: input.validationMessage, posted: new FormData(form).get('due') };
			});
		// A stale day under a later bound, left in the picker by an earlier pick.
		await page.$eval('input[type="date"]', (picker) => {
			(picker as HTMLInputElement).min = '2026-12-20';
			(picker as HTMLInputElement).value = '2026-12-10';
		});
		await page.fill('#due', '2026-12-31');
		expect(await check()).toEqual({ valid: true, message: '', posted: '2026-12-31' });
		// Text that is not a date fails the form in the field's own words.
		await page.fill('#due', 'next friday');
		expect(await check()).toEqual({ valid: false, message: 'Enter a date as YYYY-MM-DD.', posted: '' });
		await page.close();
	}, 60_000);

	it('keeps the focus in the field where the browser cannot open its picker', async () => {
		const page = await livePage(browser, Harness, FIXTURE, 1440, { initial: '' });
		await page.$eval('input[type="date"]', (picker) => {
			(picker as HTMLInputElement).showPicker = () => {
				throw new DOMException('cross-origin', 'SecurityError');
			};
		});
		await page.focus('button[aria-label="Choose a date"]');
		await page.keyboard.press('Enter');
		expect(await page.evaluate(() => document.activeElement?.id)).toBe('due');
		await page.close();
	}, 60_000);
});

describe.skipIf(GEOMETRY_SKIP !== null)('DateField filling its container', () => {
	const FILL = 'tests/fixtures/DateFieldFillHarness.svelte';

	async function cells(page: Page) {
		return page.evaluate(() =>
			[...document.querySelectorAll<HTMLElement>('[data-cell]')].map((cell) => {
				const c = cell.getBoundingClientRect();
				const control = cell.querySelector<HTMLElement>('select, input.form-input')!.getBoundingClientRect();
				const button = cell.querySelector<HTMLElement>('button[aria-label="Choose a date"]');
				const b = button?.getBoundingClientRect();
				const middle = b ? b.left + b.width / 2 : 0;
				const hits = (y: number) => {
					const hit = document.elementFromPoint(middle, y);
					return !!button && (hit === button || button.contains(hit));
				};
				let top = b ? b.top + b.height / 2 : 0;
				while (b && hits(top - 1)) top -= 1;
				let bottom = b ? b.top + b.height / 2 : 0;
				while (b && hits(bottom + 1)) bottom += 1;
				return {
					cell: [c.left, c.right],
					control: { left: control.left, right: control.right, height: control.height },
					button: b ? { right: b.right, width: b.width, target: bottom - top + 1 } : null
				};
			})
		);
	}

	for (const [width, touch] of [
		[1440, false],
		[390, false],
		[390, true]
	] as const) {
		it(`spans its cell as the select beside it does, its button at the end, at ${width}${touch ? ', touch' : ''}`, async () => {
			const host = touch
				? ({
						newPage: async (options: object) =>
							(await browser.newContext({ ...options, hasTouch: true, isMobile: true })).newPage()
					} as unknown as Browser)
				: browser;
			const page = await livePage(host, FillHarness, FILL, width, {});
			const [select, from, to, due] = await cells(page);
			for (const field of [from!, to!]) {
				// The cell's width, as the select's.
				expect(field.control.left).toBeCloseTo(field.cell[0]!, 0);
				expect(field.control.right).toBeCloseTo(field.cell[1]!, 0);
				expect(field.control.right - field.control.left).toBeCloseTo(select!.control.right - select!.control.left, 0);
				expect(field.control.height).toBeCloseTo(select!.control.height, 0);
				// The button at its end, a 44px target at or below 1024px.
				expect(field.button!.right).toBeCloseTo(field.control.right, 0);
				if (width <= 1024) {
					expect(field.button!.width).toBeGreaterThanOrEqual(44 - 0.5);
					expect(field.button!.target).toBeGreaterThanOrEqual(44 - 1);
				}
			}
			// Without `fill`, its own width.
			expect(due!.control.right - due!.control.left).toBeLessThan(due!.cell[1]! - due!.cell[0]! - 1);
			await (touch ? page.context().close() : page.close());
		}, 60_000);
	}
});
