// @vitest-environment node
/**
 * The clock note in each place a host puts it, measured in real Chromium:
 * "Times in Eastern Time (Montreal)" (ClockNote) in the command bar's left
 * zone beside two acts in the center, in a card's header (CardContainer)
 * and at a register's head (DataTable's header). In the bar at or below the
 * compact width the zones stacked, so the note took a line of its own above
 * the acts and the bar grew by a row; now it shares the acts' line as the
 * bar's count does, and the bar is as tall with it as without it at 390,
 * with a mouse and on a touch pointer, the note whole inside the bar and
 * clear of the acts. At 1440 the bar, the card's header and the register's
 * head are as tall with it as without it, the note on the title's line at
 * the header's end, whole, its ink 4.5:1 or more on its surface in light
 * and dark.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, serverPage } from './support/geometry';
import { contrast, type Rgb } from './support/pixels';
import Harness from './fixtures/ClockSurfaceHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

type Note = 'bar' | 'card' | 'table' | 'none';

async function at(width: number, note: Note, { touch = false, dark = false } = {}): Promise<Page> {
	const host = touch
		? ({
				newPage: async (options: object) =>
					(await browser.newContext({ ...options, hasTouch: true, isMobile: true })).newPage()
			} as unknown as Browser)
		: browser;
	return serverPage(host, Harness, width, { note }, dark);
}

async function done(page: Page, touch = false) {
	await (touch ? page.context().close() : page.close());
}

type Box = { left: number; right: number; top: number; bottom: number };

async function read(page: Page) {
	return page.evaluate(() => {
		const box = (element: Element | null): Box | null => {
			if (!element) return null;
			const { left, right, top, bottom } = element.getBoundingClientRect();
			return { left, right, top, bottom };
		};
		/** A computed colour as sRGB: a Tailwind colour computes as oklch. */
		const rgb = (colour: string): [number, number, number] => {
			const canvas = document.createElement('canvas');
			canvas.width = 1;
			canvas.height = 1;
			const context = canvas.getContext('2d')!;
			context.fillStyle = colour;
			context.fillRect(0, 0, 1, 1);
			const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
			return [r!, g!, b!];
		};
		/** The colour a surface paints, from the nearest box that paints one. */
		const paint = (element: Element): [number, number, number] => {
			for (let node: Element | null = element; node; node = node.parentElement) {
				const colour = getComputedStyle(node).backgroundColor;
				if (colour !== 'rgba(0, 0, 0, 0)' && colour !== 'transparent') return rgb(colour);
			}
			return [255, 255, 255];
		};
		const note = document.querySelector<HTMLElement>('[data-clock-note]');
		const bar = document.querySelector('[data-page-frame-bar]')!;
		const card = document.querySelector('.card-container-header')!;
		const table = document.querySelector('.card-header')!;
		return {
			pageScrolls: document.documentElement.scrollWidth > document.documentElement.clientWidth,
			bar: box(bar)!,
			acts: [...bar.querySelectorAll('.cmd-bar-center > button')].map((act) => box(act)!),
			card: box(card)!,
			cardTitle: box(card.querySelector('h3'))!,
			table: box(table)!,
			tableTitle: box(table.querySelector('.card-header-title'))!,
			note: note
				? {
						...box(note)!,
						cut: note.scrollWidth > note.clientWidth + 0.5,
						needs: note.scrollWidth,
						has: note.clientWidth,
						ink: rgb(getComputedStyle(note).color),
						surface: paint(note)
					}
				: null
		};
	});
}

const height = (box: Box) => box.bottom - box.top;
const overlaps = (a: Box, b: Box) =>
	a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;

describe.skipIf(GEOMETRY_SKIP !== null)('the clock note', () => {
	for (const touch of [false, true]) {
		const pointer = touch ? 'a touch pointer' : 'a mouse';
		it(`leaves the bar no taller in its left zone at 390 with ${pointer}`, async () => {
			const bare = await at(390, 'none', { touch });
			const without = await read(bare);
			await done(bare, touch);
			const page = await at(390, 'bar', { touch });
			const got = await read(page);
			expect(height(got.bar), `${height(got.bar)}px with the note, ${height(without.bar)}px without`).toBeCloseTo(
				height(without.bar),
				0
			);
			expect(got.pageScrolls).toBe(false);
			// Whole inside the bar, clear of every act, on the acts' line.
			const note = got.note!;
			expect(note.left).toBeGreaterThanOrEqual(got.bar.left);
			expect(note.top).toBeGreaterThanOrEqual(got.bar.top);
			expect(note.bottom).toBeLessThanOrEqual(got.bar.bottom);
			for (const act of got.acts) {
				expect(overlaps(note, act)).toBe(false);
				expect(act.right).toBeLessThanOrEqual(got.bar.right);
				expect(note.top).toBeGreaterThanOrEqual(act.top - 0.5);
				expect(note.bottom).toBeLessThanOrEqual(act.bottom + 0.5);
			}
			expect(note.cut, `the note needs ${note.needs}px and has ${note.has}px`).toBe(false);
			await done(page, touch);
		}, 60_000);
	}

	for (const dark of [false, true]) {
		const theme = dark ? 'dark' : 'light';
		it(`leaves the bar no taller at 1440, at its start, in ${theme}`, async () => {
			const bare = await at(1440, 'none', { dark });
			const without = await read(bare);
			await bare.close();
			const page = await at(1440, 'bar', { dark });
			const got = await read(page);
			expect(height(got.bar)).toBeCloseTo(height(without.bar), 0);
			expect(got.note!.left - got.bar.left).toBeLessThan(24);
			expect(got.note!.cut).toBe(false);
			expect(contrast(got.note!.ink as Rgb, got.note!.surface as Rgb)).toBeGreaterThanOrEqual(4.5);
			await page.close();
		}, 60_000);

		it(`stands in a card's header at 1440 on the title's line, the header no taller, in ${theme}`, async () => {
			const bare = await at(1440, 'none', { dark });
			const without = await read(bare);
			await bare.close();
			const page = await at(1440, 'card', { dark });
			const got = await read(page);
			expect(height(got.card)).toBeCloseTo(height(without.card), 0);
			const note = got.note!;
			expect(note.top).toBeLessThan(got.cardTitle.bottom);
			expect(note.bottom).toBeGreaterThan(got.cardTitle.top);
			expect(note.top).toBeGreaterThanOrEqual(got.card.top);
			expect(note.bottom).toBeLessThanOrEqual(got.card.bottom);
			// At the header's end, inside its padding.
			expect(got.card.right - note.right).toBeLessThan(24);
			expect(note.right).toBeLessThanOrEqual(got.card.right);
			expect(note.cut).toBe(false);
			expect(contrast(note.ink as Rgb, note.surface as Rgb)).toBeGreaterThanOrEqual(4.5);
			await page.close();
		}, 60_000);

		it(`stands at a register's head at 1440 on the title's line, the head no taller, in ${theme}`, async () => {
			const bare = await at(1440, 'none', { dark });
			const without = await read(bare);
			await bare.close();
			const page = await at(1440, 'table', { dark });
			const got = await read(page);
			expect(height(got.table)).toBeCloseTo(height(without.table), 0);
			const note = got.note!;
			expect(note.top).toBeLessThan(got.tableTitle.bottom);
			expect(note.bottom).toBeGreaterThan(got.tableTitle.top);
			expect(got.table.right - note.right).toBeLessThan(24);
			expect(note.right).toBeLessThanOrEqual(got.table.right);
			expect(note.cut).toBe(false);
			expect(contrast(note.ink as Rgb, note.surface as Rgb)).toBeGreaterThanOrEqual(4.5);
			await page.close();
		}, 60_000);
	}
});
