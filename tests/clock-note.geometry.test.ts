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
 *
 * Running in the page, where its place cannot hold its whole words the note
 * shows the longest of its forms that fits whole ("Eastern Time
 * (Montreal)", "Eastern Time", "ET"), never "Times in Eas…": at 390 beside
 * two wide acts (a host's "Add device" and "Retire vehicle") it is whole
 * and the bar no taller, its whole words still its text, title and
 * accessible name; from 1440 down to 320 and back each width shows one
 * form, the same both ways, settled, with no ResizeObserver loop; and in a
 * card's header or a register's head beside a long title at 390 the title
 * keeps its one line while the note gives way.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage, serverPage } from './support/geometry';
import { contrast, type Rgb } from './support/pixels';
import Harness from './fixtures/ClockSurfaceHarness.svelte';
const FIXTURE = 'tests/fixtures/ClockSurfaceHarness.svelte';
/** What the note may say on a Montreal surface, longest first (clockNoteForms). */
const FORMS = ['Times in Eastern Time (Montreal)', 'Eastern Time (Montreal)', 'Eastern Time', 'ET'];
const WHOLE = FORMS[0]!;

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

/** A live page: the note runs in it, as a host's page does. */
async function live(
	width: number,
	props: Record<string, unknown>,
	{ touch = false, dark = false } = {}
): Promise<Page> {
	const host = touch
		? ({
				newPage: async (options: object) =>
					(await browser.newContext({ ...options, hasTouch: true, isMobile: true })).newPage()
			} as unknown as Browser)
		: browser;
	const page = await livePage(host, Harness, FIXTURE, width, props, dark);
	// A ResizeObserver loop is said on the window: kept for the test to read.
	await page.evaluate(() => {
		const errors: string[] = [];
		(window as unknown as { noteErrors: string[] }).noteErrors = errors;
		window.addEventListener('error', (event) => errors.push(String(event.message)));
	});
	return page;
}

const settle = (page: Page) =>
	page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

/** The note as a reader sees it: the form it shows, whether that is cut, and its whole words. */
async function seen(page: Page) {
	return page.evaluate(() => {
		// A page with no note reads its place as an empty box.
		const note = document.querySelector<HTMLElement>('[data-clock-note]') ?? document.createElement('span');
		const box = (element: Element) => {
			const { left, right, top, bottom } = element.getBoundingClientRect();
			return { left, right, top, bottom };
		};
		const bar = document.querySelector('[data-page-frame-bar]')!;
		const range = (element: Element) => {
			const r = document.createRange();
			r.selectNodeContents(element);
			return new Set([...r.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top))).size;
		};
		const card = document.querySelector('.card-container-header')!;
		const table = document.querySelector('.card-header')!;
		return {
			shows: note.dataset.clockShown ?? note.textContent,
			text: note.textContent,
			title: note.getAttribute('title'),
			cut: note.scrollWidth > note.clientWidth + 0.5,
			note: box(note),
			bar: box(bar),
			acts: [...bar.querySelectorAll('.cmd-bar-center > button')].map(box),
			card: box(card),
			cardTitle: box(card.querySelector('h3')!),
			cardTitleLines: range(card.querySelector('h3')!),
			table: box(table),
			tableTitle: box(table.querySelector('.card-header-title')!),
			tableTitleLines: range(table.querySelector('.card-header-title')!),
			pageScrolls: document.documentElement.scrollWidth > document.documentElement.clientWidth,
			errors: (window as unknown as { noteErrors: string[] }).noteErrors
		};
	});
}

describe.skipIf(GEOMETRY_SKIP !== null)('the clock note in the page, where its place cannot hold its words', () => {
	for (const touch of [false, true]) {
		const pointer = touch ? 'a touch pointer' : 'a mouse';
		it(`shows whole words beside two wide acts at 390, the bar no taller, with ${pointer}`, async () => {
			const bare = await live(390, { note: 'none', acts: 'wide' }, { touch });
			const without = await seen(bare);
			await done(bare, touch);
			const page = await live(390, { note: 'bar', acts: 'wide' }, { touch });
			const got = await seen(page);
			// Never "Times in Eas…": a form, whole, with no ellipsis.
			expect(got.cut, `"${got.shows}" in ${got.note.right - got.note.left}px`).toBe(false);
			expect(FORMS).toContain(got.shows);
			expect(got.shows).not.toBe(WHOLE);
			// Its whole words stay its text, its title and what a screen reader reads.
			expect(got.text).toBe(WHOLE);
			expect(got.title).toBe(WHOLE);
			expect(await page.locator('[data-clock-note]').ariaSnapshot()).toBe(`- text: ${WHOLE}`);
			// The bar no taller, the note on the acts' line, clear of them.
			expect(height(got.bar)).toBeCloseTo(height(without.bar), 0);
			expect(got.pageScrolls).toBe(false);
			expect(got.note.left).toBeGreaterThanOrEqual(got.bar.left);
			for (const act of got.acts) {
				expect(overlaps(got.note, act)).toBe(false);
				expect(act.right).toBeLessThanOrEqual(got.bar.right);
				expect(got.note.top).toBeGreaterThanOrEqual(act.top - 0.5);
				expect(got.note.bottom).toBeLessThanOrEqual(act.bottom + 0.5);
			}
			expect(got.errors).toEqual([]);
			await done(page, touch);
		}, 60_000);
	}

	it('shows one form for each width from 1440 down to 320 and back, settled, with no ResizeObserver loop', async () => {
		const page = await live(1440, { note: 'bar', acts: 'wide' });
		// How many times the form changed: once at most for each step.
		await page.evaluate(() => {
			const note = document.querySelector('[data-clock-note]')!;
			const w = window as unknown as { formChanges: number };
			w.formChanges = 0;
			new MutationObserver((records) => (w.formChanges += records.length)).observe(note, {
				attributes: true,
				attributeFilter: ['data-clock-shown']
			});
		});
		const widths: number[] = [];
		for (let width = 1440; width >= 320; width -= width > 600 ? 40 : 5) widths.push(width);
		if (widths.at(-1) !== 320) widths.push(320);
		const walk = async (order: number[]) => {
			const forms = new Map<number, string>();
			for (const width of order) {
				await page.evaluate(() => ((window as unknown as { formChanges: number }).formChanges = 0));
				await page.setViewportSize({ width, height: 844 });
				await settle(page);
				const first = await seen(page);
				await settle(page);
				await settle(page);
				const later = await seen(page);
				const changes = await page.evaluate(() => (window as unknown as { formChanges: number }).formChanges);
				// Settled: no swing between two forms.
				expect(later.shows, `at ${width}`).toBe(first.shows);
				expect(changes, `at ${width}`).toBeLessThanOrEqual(1);
				expect(FORMS, `at ${width}`).toContain(later.shows);
				// Whole, or its shortest form when even that cannot be whole.
				if (later.shows !== FORMS.at(-1)) expect(later.cut, `"${later.shows}" at ${width}`).toBe(false);
				expect(later.pageScrolls, `at ${width}`).toBe(false);
				forms.set(width, later.shows!);
			}
			return forms;
		};
		const down = await walk(widths);
		const up = await walk([...widths].reverse());
		for (const width of widths) expect(up.get(width), `at ${width}`).toBe(down.get(width));
		// Whole at a desk, and gives way on a phone.
		expect(down.get(1440)).toBe(WHOLE);
		expect(down.get(390)).not.toBe(WHOLE);
		expect((await seen(page)).errors).toEqual([]);
		await page.close();
	}, 180_000);

	const LONG = 'Current departure at the depot';
	for (const note of ['card', 'table'] as const) {
		const place = note === 'card' ? "a card's header" : "a register's head";
		it(`gives way in ${place} beside a long title at 390, the title on one line, the header no taller`, async () => {
			const props = { note, cardTitle: LONG, tableTitle: LONG };
			const bare = await live(390, { ...props, note: 'none' });
			const without = await seen(bare);
			await bare.close();
			const page = await live(390, props);
			const got = await seen(page);
			const header = note === 'card' ? got.card : got.table;
			const title = note === 'card' ? got.cardTitle : got.tableTitle;
			const lines = note === 'card' ? got.cardTitleLines : got.tableTitleLines;
			expect(lines, 'the title keeps its words on one line').toBe(1);
			expect(height(header)).toBeCloseTo(height(note === 'card' ? without.card : without.table), 0);
			expect(got.cut, `"${got.shows}" in ${got.note.right - got.note.left}px`).toBe(false);
			expect(FORMS).toContain(got.shows);
			expect(got.shows).not.toBe(WHOLE);
			expect(got.text).toBe(WHOLE);
			// On the title's line, after it, at the header's end.
			expect(got.note.top).toBeLessThan(title.bottom);
			expect(got.note.bottom).toBeGreaterThan(title.top);
			expect(got.note.left).toBeGreaterThanOrEqual(title.right);
			expect(got.note.right).toBeLessThanOrEqual(header.right);
			expect(got.pageScrolls).toBe(false);
			expect(got.errors).toEqual([]);
			await page.close();
		}, 60_000);
	}
});
