// @vitest-environment node
/**
 * A page's tab strip beside the page's status, measured in real Chromium:
 * eight tabs, each an icon and a label, and the status chip at the strip's
 * end, at 390, 360 and 1440.
 *
 * On a phone the tabs show their icons alone and scroll sideways in their
 * own lane, which ends before the chip: no tab is drawn over the chip's box,
 * and while the lane scrolls the chip stands 1rem past the lane's end, so a
 * tab cut at that end fades out inside the lane and never reads as passing
 * under the chip (the lane ended flush with the status, 0.5rem from the
 * chip, and the sixth tab's icon was cut against it). The open tab is in
 * view, whole and clear of the fades, as the page opens on it (the first,
 * one in the middle, the last), at once and to stay; when the open tab
 * changes, also with reduced motion; and a tab the keyboard focuses, the
 * focus moving from tab to tab as before. Every tab is a 44px target and
 * nothing scrolls the page sideways. Where more of the strip lies before
 * it, the strip rests with the tab before its first whole tab cut at its
 * start, that tab's icon inside the start fade, so the fade shows (it rested
 * each tab at its padding, the tab before wholly out of sight, and the fade
 * drew over empty padding). At 1440 every tab shows with its label and
 * nothing moves: the strip does not scroll and keeps the room it had beside
 * the status.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import Harness from './fixtures/PageTabsStripHarness.svelte';

const FIXTURE = 'tests/fixtures/PageTabsStripHarness.svelte';

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

type Box = { left: number; right: number; top: number; bottom: number };

/** The strip, its tabs and the chip after it, as drawn. */
async function read(page: Page) {
	return page.evaluate(() => {
		const box = (element: Element): Box => {
			const r = element.getBoundingClientRect();
			return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
		};
		const strip = document.querySelector<HTMLElement>('.page-tabs-list')!;
		const status = document.querySelector<HTMLElement>('.page-tabs-status')!;
		const chips = Array.from(status.children).map(box);
		const stripBox = strip.getBoundingClientRect();
		const laneLeft = stripBox.left + strip.clientLeft;
		const fadeSize = getComputedStyle(strip).getPropertyValue('--gawdux-scroll-fade-size').trim();
		const rootFont = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
		const root = document.documentElement;
		const frame = document.querySelector<HTMLElement>('.page-frame-surface')!;
		const shell = document.querySelector<HTMLElement>('.gawdux-page-tabs')!;
		return {
			lane: { left: laneLeft, right: laneLeft + strip.clientWidth, top: stripBox.top, bottom: stripBox.bottom },
			scrollLeft: strip.scrollLeft,
			range: strip.scrollWidth - strip.clientWidth,
			fade: strip.dataset['scrollFade'] ?? null,
			labels: strip.dataset['labels'] ?? null,
			margin: fadeSize.endsWith('rem') ? Number.parseFloat(fadeSize) * rootFont : Number.parseFloat(fadeSize),
			status: box(status),
			chip: {
				left: Math.min(...chips.map((c) => c.left)),
				right: Math.max(...chips.map((c) => c.right)),
				top: Math.min(...chips.map((c) => c.top)),
				bottom: Math.max(...chips.map((c) => c.bottom))
			},
			tabs: Array.from(strip.querySelectorAll<HTMLElement>('[role="tab"]')).map((tab) => ({
				...box(tab),
				name: tab.textContent?.trim() ?? '',
				open: tab.classList.contains('active'),
				focused: document.activeElement === tab,
				icon: box(tab.querySelector('svg')!)
			})),
			sideways: [root, frame, shell].some((element) => element.scrollWidth > element.clientWidth)
		};
	});
}

type Read = Awaited<ReturnType<typeof read>>;

const overlaps = (a: Box, b: Box) =>
	a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;

/** A tab as the lane draws it: its box cut to the lane, null when none of it shows. */
function drawn(tab: Box, lane: Box): Box | null {
	const left = Math.max(tab.left, lane.left);
	const right = Math.min(tab.right, lane.right);
	return right - left > 0.5 ? { ...tab, left, right } : null;
}

/** The tab stands whole in the lane and clear of the fade at each edge where one is drawn. */
function expectInView(got: Read, tab: Box & { name: string }, after = '') {
	const fadesStart = got.fade === 'start' || got.fade === 'both';
	const fadesEnd = got.fade === 'end' || got.fade === 'both';
	const where = `${after}${tab.name} at ${tab.left.toFixed(1)}..${tab.right.toFixed(1)}, lane ${got.lane.left.toFixed(1)}..${got.lane.right.toFixed(1)}, fade ${got.fade}`;
	expect(tab.left, where).toBeGreaterThanOrEqual(got.lane.left + (fadesStart ? got.margin : 0) - 0.5);
	expect(tab.right, where).toBeLessThanOrEqual(got.lane.right - (fadesEnd ? got.margin : 0) + 0.5);
}

/** No tab is drawn over the chip, which keeps its space; nothing scrolls the page sideways. */
function expectClearOfTheChip(got: Read) {
	for (const tab of got.tabs) {
		const part = drawn(tab, got.lane);
		if (part) expect(overlaps(part, got.chip), `${tab.name} is drawn over the chip`).toBe(false);
	}
	expect(got.lane.right).toBeLessThanOrEqual(got.status.left + 0.5);
	expect(got.sideways).toBe(false);
}

/** The strip once it has stopped scrolling. */
async function settled(page: Page): Promise<Read> {
	let last = Number.NaN;
	for (let i = 0; i < 60; i++) {
		await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
		const left = await page.$eval('.page-tabs-list', (strip) => strip.scrollLeft);
		if (left === last) return read(page);
		last = left;
	}
	return read(page);
}

const OPEN = [
	{ place: 'first', index: 0 },
	{ place: 'middle', index: 3 },
	{ place: 'last', index: 7 }
];

describe.skipIf(GEOMETRY_SKIP !== null)("a page's tab strip beside its status, on a phone", () => {
	for (const width of [390, 360]) {
		for (const { place, index } of OPEN) {
			it(`keeps its tabs clear of the chip and the ${place} tab, open, in view at ${width}`, async () => {
				const page = await livePage(browser, Harness, FIXTURE, width, { open: index });
				const got = await read(page);
				expect(got.labels).toBe('icons');
				expect(got.range).toBeGreaterThan(0);
				expectClearOfTheChip(got);
				// The lane ends before the chip: the chip stands 1rem past it.
				expect(got.chip.left - got.lane.right).toBeGreaterThanOrEqual(16 - 0.5);
				const open = got.tabs.find((tab) => tab.open)!;
				expect(open.name).toBe(got.tabs[index]!.name);
				expectInView(got, open);
				for (const tab of got.tabs) {
					expect(tab.right - tab.left, `${tab.name} is 44px wide`).toBeGreaterThanOrEqual(44 - 0.5);
					expect(tab.bottom - tab.top, `${tab.name} is 44px tall`).toBeGreaterThanOrEqual(44 - 0.5);
				}
				// At once, and to stay: the first paint shows it and nothing scrolls after.
				const later = await settled(page);
				expect(later.scrollLeft).toBe(got.scrollLeft);
				await page.close();
			}, 60_000);
		}
	}

	it('brings the open tab into view when it changes, there and back, at 390', async () => {
		const page = await livePage(browser, Harness, FIXTURE, 390, { open: 0 });
		await page.evaluate(() => (window as unknown as { openPageTab: (i: number) => void }).openPageTab(6));
		let got = await settled(page);
		let open = got.tabs.find((tab) => tab.open)!;
		expect(open.name).toBe(got.tabs[6]!.name);
		expectInView(got, open);
		expectClearOfTheChip(got);
		await page.evaluate(() => (window as unknown as { openPageTab: (i: number) => void }).openPageTab(0));
		got = await settled(page);
		open = got.tabs.find((tab) => tab.open)!;
		expect(open.name).toBe(got.tabs[0]!.name);
		expectInView(got, open);
		expect(got.scrollLeft).toBe(0);
		await page.close();
	}, 60_000);

	it('brings it into view at once when the reader prefers reduced motion, at 390', async () => {
		const page = await livePage(browser, Harness, FIXTURE, 390, { open: 0 });
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.evaluate(() => (window as unknown as { openPageTab: (i: number) => void }).openPageTab(7));
		await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
		const got = await read(page);
		const open = got.tabs.find((tab) => tab.open)!;
		expect(open.name).toBe(got.tabs[7]!.name);
		expectInView(got, open);
		await page.close();
	}, 60_000);

	for (const width of [390, 360]) {
		it(`moves the focus from tab to tab and keeps the focused tab in view at ${width}`, async () => {
			const page = await livePage(browser, Harness, FIXTURE, width, { open: 0 });
			await page.focus('.page-tabs-list [role="tab"]');
			const step = async (key: string, expected: number) => {
				await page.keyboard.press(key);
				const got = await settled(page);
				expect(got.tabs.findIndex((tab) => tab.focused), `${key} focuses tab ${expected}`).toBe(expected);
				expectInView(got, got.tabs[expected]!, `${key}: `);
				expectClearOfTheChip(got);
				return got;
			};
			for (let index = 1; index < 8; index++) await step('Tab', index);
			for (let index = 6; index >= 0; index--) await step('Shift+Tab', index);
			// The arrow keys move no focus between tabs and scroll the strip
			// as the browser does, as before.
			await page.keyboard.press('ArrowRight');
			const got = await settled(page);
			expect(got.tabs.findIndex((tab) => tab.focused)).toBe(0);
			expect(got.sideways).toBe(false);
			// The focus moves; the open tab stays the one that was open.
			expect(got.tabs.find((tab) => tab.open)!.name).toBe(got.tabs[0]!.name);
			await page.close();
		}, 60_000);
	}
});

/**
 * Where more of the strip lies before it, the fade at its start shows a cut
 * tab: some tab's icon is drawn inside the fade, within its two thirds
 * nearest the edge, where the fade has taken a third of its ink or more. The
 * strip rested each tab 8px in, at its padding, so the tab before it lay
 * wholly past the edge and the fade drew over empty padding: no fade showed.
 */
function expectStartFadeShows(got: Read, where: string) {
	const reach = got.lane.left + (got.margin * 2) / 3;
	const shown = got.tabs.some((tab) => {
		const part = drawn(tab.icon, got.lane);
		return part !== null && part.left < reach - 0.5;
	});
	const icons = got.tabs
		.map((tab) => drawn(tab.icon, got.lane))
		.filter((part): part is Box => part !== null)
		.map((part) => `${part.left.toFixed(1)}..${part.right.toFixed(1)}`)
		.join(', ');
	expect(shown, `${where}: an icon in the start fade (lane from ${got.lane.left}, icons ${icons})`).toBe(true);
}

describe.skipIf(GEOMETRY_SKIP !== null)('a strip that scrolls shows a cut tab in its start fade', () => {
	for (const width of [390, 360]) {
		it(`rests with the tab before it in the start fade at ${width}, a middle tab open`, async () => {
			let rests = 0;
			for (const index of [4, 5, 6]) {
				const page = await livePage(browser, Harness, FIXTURE, width, { open: index });
				const got = await read(page);
				// A rest between the strip's ends: the end of the strip rests
				// where its last tab ends, wherever that cuts its start.
				if ((got.fade === 'start' || got.fade === 'both') && got.scrollLeft < got.range - 1) {
					rests += 1;
					expectStartFadeShows(got, `tab ${index} open at ${width}`);
					expectInView(got, got.tabs.find((tab) => tab.open)!);
				}
				await page.close();
			}
			expect(rests, 'a middle tab rests the strip between its ends').toBeGreaterThan(0);
		}, 90_000);
	}

	it('rests there after the open tab changes, at 390', async () => {
		const page = await livePage(browser, Harness, FIXTURE, 390, { open: 0 });
		await page.evaluate(() => (window as unknown as { openPageTab: (i: number) => void }).openPageTab(5));
		const got = await settled(page);
		expect(got.fade).toBe('both');
		expectStartFadeShows(got, 'tab 5 opened at 390');
		expectInView(got, got.tabs.find((tab) => tab.open)!);
		await page.close();
	}, 60_000);
});

describe.skipIf(GEOMETRY_SKIP !== null)("a page's tab strip beside its status, at 1440", () => {
	for (const { place, index } of OPEN) {
		it(`shows every tab with its label and does not move, the ${place} tab open`, async () => {
			const page = await livePage(browser, Harness, FIXTURE, 1440, { open: index });
			const got = await read(page);
			expect(got.labels).toBeNull();
			expect(got.range).toBeLessThanOrEqual(0);
			expect(got.scrollLeft).toBe(0);
			expect(got.fade).toBeNull();
			expectClearOfTheChip(got);
			// The strip keeps the room it had: it ends where the status
			// begins, the chip 0.5rem past it.
			expect(Math.abs(got.lane.right - got.status.left)).toBeLessThanOrEqual(0.5);
			expect(Math.abs(got.chip.left - got.status.left - 8)).toBeLessThanOrEqual(0.5);
			const open = got.tabs.find((tab) => tab.open)!;
			expect(open.name).toBe(got.tabs[index]!.name);
			expectInView(got, open);
			await page.close();
		}, 60_000);
	}
});
