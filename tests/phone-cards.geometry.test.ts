// @vitest-environment node
/**
 * A register in a card on a phone, read as cards, measured in real Chromium
 * at 390 and 360, light and dark (`.responsive-card-table`, a DataTable in
 * a detail page's tab):
 * - One inset on all four sides: the cards stand 8px (the compact inset)
 *   under the card's header band, in from its sides and above its bottom
 *   edge. They stood about 4px under the band and above the edge and 8px
 *   from the sides.
 * - One label style: a card's labels are ReadonlyField's (`.readonly-label`),
 *   the size, weight and ink of the labels on the same tab. They were
 *   smaller, semibold and muted, so one tab drew two label styles.
 * - An opened row's detail spans its card under the row: the card's edge
 *   runs on around it, no gap between them, its bottom corners the card's.
 *   It was drawn as a band of its own between two cards. At 1440 it stays
 *   a table row spanning the columns.
 * - A row's name that is a link (`.row-link` in `data-card="title"`) is
 *   drawn at its text's height and keeps a 44px target reaching into the
 *   card's padding, never past its edge. Drawn 44px tall, it stood 12px of
 *   empty space above and below a 20px name, and the card's next line stood
 *   59px from its top. The row's own control and a button in another cell
 *   keep their 44px.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import Harness from './fixtures/PhoneCardsHarness.svelte';

const FIXTURE = 'tests/fixtures/PhoneCardsHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

type Box = { left: number; right: number; top: number; bottom: number };

async function read(page: Page) {
	return page.evaluate(() => {
		const box = (element: Element): Box => {
			const { left, right, top, bottom } = element.getBoundingClientRect();
			return { left, right, top, bottom };
		};
		const inner = (element: HTMLElement): Box => {
			const r = element.getBoundingClientRect();
			return {
				left: r.left + element.clientLeft,
				right: r.left + element.clientLeft + element.clientWidth,
				top: r.top + element.clientTop,
				bottom: r.top + element.clientTop + element.clientHeight
			};
		};
		const [lte, units] = [...document.querySelectorAll<HTMLElement>('.responsive-card-table')] as [HTMLElement, HTMLElement];
		const style = (element: Element, pseudo?: string) => {
			const s = getComputedStyle(element, pseudo);
			return { fontSize: s.fontSize, fontWeight: s.fontWeight, lineHeight: s.lineHeight, color: s.color };
		};
		const opened = units.querySelector('[data-unit="b"]')!.closest('tr')!;
		const detail = opened.nextElementSibling as HTMLElement;
		const after = detail.nextElementSibling as HTMLElement;
		const detailStyle = getComputedStyle(detail);
		const openedStyle = getComputedStyle(opened);
		return {
			lte: {
				inner: inner(lte),
				header: box(lte.querySelector('.card-header')!),
				cards: [...lte.querySelectorAll('tbody > tr')].map(box)
			},
			labels: {
				field: style(document.querySelector('.readonly-label')!),
				cells: [...lte.querySelectorAll('tbody > tr > td[data-label]')].map((td) => style(td, '::before'))
			},
			detail: {
				display: detailStyle.display,
				row: box(opened),
				box: box(detail),
				content: box(detail.querySelector('[data-detail]')!),
				next: box(after),
				rowCorners: [openedStyle.borderBottomLeftRadius, openedStyle.borderBottomRightRadius],
				corners: [detailStyle.borderBottomLeftRadius, detailStyle.borderBottomRightRadius],
				edges: [detailStyle.borderTopWidth, detailStyle.borderRightWidth, detailStyle.borderBottomWidth, detailStyle.borderLeftWidth],
				edgeColor: detailStyle.borderLeftColor,
				rowEdgeColor: openedStyle.borderLeftColor,
				cell: box(detail.querySelector('td')!)
			}
		};
	});
}

const near = (a: number, b: number) => Math.abs(a - b) <= 0.5;

describe.skipIf(GEOMETRY_SKIP !== null)('a register in a card, read as cards', () => {
	for (const width of [320, 390, 641, 1024]) {
		it(`keeps each label beside its value and wraps under the value at ${width}`, async () => {
			const page = await livePage(browser, Harness, FIXTURE, width);
			const fields = await page.locator('[data-fields] > td').evaluateAll((cells) =>
				cells.map((cell) => {
					const { left, right, top, bottom } = cell.getBoundingClientRect();
					const range = document.createRange();
					range.selectNodeContents(cell);
					const lines = [...range.getClientRects()]
						.filter((r) => r.width > 0)
						.map(({ left, right, top, bottom }) => ({ left, right, top, bottom }));
					const label = getComputedStyle(cell, '::before');
					return { left, right, top, bottom, lines, labelWidth: parseFloat(label.width) };
				})
			);
			await page.close();

			const first = fields[0]!;
			const start = first.lines[0]!.left;
			const inset = start - first.left;
			expect(inset).toBeLessThanOrEqual(128);
			expect(inset).toBeLessThanOrEqual((first.right - first.left) * 0.4 + 0.5);
			expect(inset).toBeGreaterThan(90);
			for (const [i, cell] of fields.slice(0, 4).entries()) {
				expect(cell.left + cell.labelWidth).toBeLessThan(start);
				expect(cell.lines[0]!.top - cell.top).toBeLessThan(8);
				for (const line of cell.lines) {
					expect(near(line.left, start)).toBe(true);
					expect(line.right).toBeLessThanOrEqual(cell.right + 0.5);
					expect(line.bottom).toBeLessThanOrEqual(cell.bottom + 0.5);
				}
				expect(fields[i + 1]!.top).toBeGreaterThan(cell.bottom);
			}
			// The third label wraps beside a single digit. Its full height belongs to the field.
			expect(fields[2]!.bottom - fields[2]!.top).toBeGreaterThanOrEqual(32);
			if (width <= 390) expect(fields[3]!.lines.length).toBeGreaterThan(1);
			expect(near(fields[4]!.lines[0]!.left, first.left)).toBe(true);
		});
	}

	it('keeps selects and action groups full width under their labels', async () => {
		const page = await livePage(browser, Harness, FIXTURE, 320);
		const controls = await page.locator('[data-controls] select, [data-controls] .table-actions').evaluateAll((items) =>
			items.map((item) => {
				const cell = item.closest('td')!;
				return {
					inset: item.getBoundingClientRect().top - cell.getBoundingClientRect().top,
					width: item.getBoundingClientRect().width,
					available: cell.clientWidth,
					overflow: cell.scrollWidth - cell.clientWidth
				};
			})
		);
		await page.close();
		expect(controls).toHaveLength(2);
		for (const control of controls) {
			expect(control.inset).toBeGreaterThanOrEqual(16);
			expect(near(control.width, control.available)).toBe(true);
			expect(control.overflow).toBe(0);
		}
	});

	for (const width of [390, 360]) {
		for (const dark of [false, true]) {
			const theme = dark ? 'dark' : 'light';
			it(`stands its cards 8px in on all four sides at ${width}, ${theme}`, async () => {
				const page = await livePage(browser, Harness, FIXTURE, width, {}, dark);
				const { lte } = await read(page);
				const first = lte.cards[0]!;
				const last = lte.cards.at(-1)!;
				const insets = {
					top: first.top - lte.header.bottom,
					left: first.left - lte.inner.left,
					right: lte.inner.right - first.right,
					bottom: lte.inner.bottom - last.bottom
				};
				for (const [side, inset] of Object.entries(insets)) {
					expect(near(inset, 8), `${side} inset ${inset.toFixed(2)}px`).toBe(true);
				}
				await page.close();
			}, 60_000);

			it(`labels its cards as ReadonlyField labels the tab at ${width}, ${theme}`, async () => {
				const page = await livePage(browser, Harness, FIXTURE, width, {}, dark);
				const { labels } = await read(page);
				expect(labels.cells.length).toBeGreaterThan(0);
				for (const cell of labels.cells) expect(cell).toEqual(labels.field);
				await page.close();
			}, 60_000);

			it(`draws an opened row's detail inside its card at ${width}, ${theme}`, async () => {
				const page = await livePage(browser, Harness, FIXTURE, width, {}, dark);
				const { detail } = await read(page);
				// The card runs on under its row: no gap, the same sides.
				expect(near(detail.box.top, detail.row.bottom), `detail at ${detail.box.top}, row ends ${detail.row.bottom}`).toBe(true);
				expect(near(detail.box.left, detail.row.left)).toBe(true);
				expect(near(detail.box.right, detail.row.right)).toBe(true);
				// The card's edge goes around it, in the card's colour, and its corners are the card's.
				expect(detail.edges).toEqual(['0px', '1px', '1px', '1px']);
				expect(detail.edgeColor).toBe(detail.rowEdgeColor);
				expect(detail.rowCorners).toEqual(['0px', '0px']);
				expect(detail.corners).toEqual(['8px', '8px']);
				// Its content spans the card inside its edge.
				expect(near(detail.cell.left, detail.box.left + 1)).toBe(true);
				expect(near(detail.cell.right, detail.box.right - 1)).toBe(true);
				expect(detail.content.bottom).toBeLessThanOrEqual(detail.box.bottom + 0.5);
				// The next card stands the cards' gap below.
				expect(near(detail.next.top - detail.box.bottom, 10)).toBe(true);
				await page.close();
			}, 60_000);
		}
	}

	it("keeps an opened row's detail a table row spanning the columns at 1440", async () => {
		const page = await livePage(browser, Harness, FIXTURE, 1440);
		const { detail } = await read(page);
		expect(detail.display).toBe('table-row');
		expect(near(detail.box.top, detail.row.bottom)).toBe(true);
		await page.close();
	}, 60_000);

	/** The documents register: each card's title link, its target, its next line, its controls. */
	async function titles(page: Page) {
		return page.evaluate(() => {
			return [...document.querySelectorAll<HTMLAnchorElement>('a[data-doc]')].map((link) => {
				const card = link.closest('tr')!;
				// A point is hit only in view.
				card.scrollIntoView({ block: 'center' });
				const c = card.getBoundingClientRect();
				const l = link.getBoundingClientRect();
				const x = l.left + Math.min(l.width / 2, 8);
				const hits = (y: number) => {
					const hit = document.elementFromPoint(x, y);
					return hit === link || link.contains(hit);
				};
				let top = l.top + l.height / 2;
				while (hits(top - 1)) top -= 1;
				let bottom = l.top + l.height / 2;
				while (hits(bottom + 1)) bottom += 1;
				const lineHeight = parseFloat(getComputedStyle(link).lineHeight);
				const end = card.querySelector('[data-end]')!.getBoundingClientRect();
				const act = card.querySelector('[data-act]')!.getBoundingClientRect();
				return {
					cardTop: c.top + card.clientTop,
					cardBottom: c.bottom,
					height: l.height,
					lineHeight,
					targetTop: top,
					targetBottom: bottom + 1,
					next: card.querySelector('[data-kind]')!.getBoundingClientRect().top - c.top,
					end: end.height,
					act: act.height
				};
			});
		});
	}

	for (const width of [390, 360]) {
		for (const touch of [false, true]) {
			const pointer = touch ? 'touch' : 'mouse';
			it(`draws a card's title link at its text's height with a 44px target at ${width}, ${pointer}`, async () => {
				const host = touch
					? ({
							newPage: async (options: object) =>
								(await browser.newContext({ ...options, hasTouch: true, isMobile: true })).newPage()
						} as unknown as Browser)
					: browser;
				const page = await livePage(host, Harness, FIXTURE, width);
				const [short, long] = await titles(page);
				for (const card of [short!, long!]) {
					// The name is its lines, no empty space around it.
					expect(Math.round(card.height / card.lineHeight) * card.lineHeight).toBeCloseTo(card.height, 0);
					// Its target is 44px tall at least, and stays inside the card.
					expect(card.targetBottom - card.targetTop).toBeGreaterThanOrEqual(44 - 1);
					expect(card.targetTop).toBeGreaterThanOrEqual(card.cardTop);
					// The row's own control and another cell's button keep their 44px.
					expect(card.end).toBeGreaterThanOrEqual(44 - 0.5);
					expect(card.act).toBeGreaterThanOrEqual(44 - 0.5);
				}
				// A one-line name: 20px, the card's next line its edge, padding, name and gap
				// (1 + 14 + 20 + 12 = 47px) from its top. It stood 59px.
				expect(short!.height).toBeCloseTo(20, 0);
				expect(short!.next).toBeCloseTo(47, 0);
				// A name taller than 44px is its own target, reaching no further.
				expect(long!.height).toBeGreaterThan(44);
				expect(long!.targetBottom - long!.targetTop).toBeCloseTo(long!.height, 0);
				await (touch ? page.context().close() : page.close());
			}, 60_000);
		}
	}

	it("keeps a card's title link focus ring on the name", async () => {
		const page = await livePage(browser, Harness, FIXTURE, 390);
		await page.keyboard.press('Tab');
		const focused = await page.evaluate(() => {
			const link = document.querySelector<HTMLAnchorElement>('a[data-doc="d1"]')!;
			link.focus();
			const style = getComputedStyle(link);
			return {
				visible: link.matches(':focus-visible'),
				outline: style.outlineStyle,
				height: link.getBoundingClientRect().height,
				after: getComputedStyle(link, '::after').backgroundColor
			};
		});
		expect(focused.visible).toBe(true);
		expect(focused.outline).toBe('solid');
		expect(focused.height).toBeCloseTo(20, 0);
		// The hit area draws nothing.
		expect(focused.after).toBe('rgba(0, 0, 0, 0)');
		await page.close();
	}, 60_000);
});
