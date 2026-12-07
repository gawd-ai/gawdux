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
});
