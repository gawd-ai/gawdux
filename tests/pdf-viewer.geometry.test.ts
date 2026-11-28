// @vitest-environment node
/**
 * The PDF viewer in real Chromium with real pdf.js. Pages fit the viewer's
 * width on a phone and on a desktop, draw when they come near the view and
 * are released when they move far from it, the page indicator follows the
 * scroll, zoom widens the pages inside the viewer's own scroller (never the
 * page's), the controls are 44px targets on a phone, and a file that is not
 * a PDF shows the host's fallback and reports the failure.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, Page } from 'playwright-core';
import { GEOMETRY_SKIP, geometry, livePage } from './support/geometry';
import { samplePdfDataUrl } from './support/sample-pdf';
import Harness from './fixtures/PdfViewerHarness.svelte';

const FIXTURE = 'tests/fixtures/PdfViewerHarness.svelte';
const LETTER = [612, 792] as const;
const TWELVE = samplePdfDataUrl(Array.from({ length: 12 }, () => LETTER));

let browser: Browser;
beforeAll(async () => {
	if (!GEOMETRY_SKIP) browser = await geometry.launch();
}, 60_000);
afterAll(async () => {
	await browser?.close();
});

async function ready(page: Page) {
	await page.waitForFunction(() => document.querySelector('.pdf-viewer')?.getAttribute('data-status') !== 'loading', null, {
		timeout: 20_000
	});
}

async function settle(page: Page) {
	await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 400)));
}

async function read(page: Page) {
	return page.evaluate(() => {
		const scroller = document.querySelector('.pdf-viewer-scroller') as HTMLElement;
		const frames = [...document.querySelectorAll('.pdf-viewer-frame')] as HTMLElement[];
		const canvases = [...document.querySelectorAll('.pdf-viewer-frame canvas')] as HTMLCanvasElement[];
		const centre = (canvas: HTMLCanvasElement) => {
			if (!canvas.width) return null;
			const context = canvas.getContext('2d')!;
			const [r, g, b] = context.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1).data;
			return { r, g, b };
		};
		return {
			status: document.querySelector('.pdf-viewer')!.getAttribute('data-status'),
			indicator: document.querySelector('.pdf-viewer-page')!.textContent!.trim(),
			pageScrolls: document.documentElement.scrollWidth > document.documentElement.clientWidth,
			scroller: { width: scroller.clientWidth, scrollWidth: scroller.scrollWidth, left: scroller.getBoundingClientRect().left },
			frames: frames.map((frame) => frame.getBoundingClientRect().width),
			drawn: canvases.map((canvas) => canvas.hasAttribute('data-drawn')),
			firstCentre: canvases[0] ? centre(canvases[0]) : null,
			buttons: [...document.querySelectorAll('.pdf-viewer-bar button')].map((button) => button.getBoundingClientRect().height),
			failures: document.querySelector('[data-box]')!.getAttribute('data-failures'),
			fallback: !!document.querySelector('.pdf-viewer-failure [data-fallback]')
		};
	});
}

describe.skipIf(GEOMETRY_SKIP)('the PDF viewer', () => {
	for (const width of [390, 360]) {
		it(`fits a phone at ${width}, draws the first pages only and offers 44px controls`, async () => {
			const page = await livePage(browser, Harness, FIXTURE, width, { src: TWELVE });
			await ready(page);
			await settle(page);
			const got = await read(page);
			expect(got.status).toBe('ready');
			expect(got.pageScrolls).toBe(false);
			expect(got.frames).toHaveLength(12);
			expect(got.frames[0]).toBeCloseTo(got.scroller.width - 24, 0);
			expect(got.drawn[0]).toBe(true);
			expect(got.drawn[11]).toBe(false);
			// The rectangle is drawn: the centre is coloured, not white.
			expect(got.firstCentre).not.toBeNull();
			expect(got.firstCentre!.b).toBeGreaterThan(150);
			expect(got.firstCentre!.g).toBeLessThan(150);
			for (const height of got.buttons) expect(height).toBeGreaterThanOrEqual(44);
			expect(got.indicator).toBe('Page 1 of 12');
			await page.close();
		}, 60_000);
	}

	it('draws the last page and releases the first when scrolled to the end', async () => {
		const page = await livePage(browser, Harness, FIXTURE, 390, { src: TWELVE });
		await ready(page);
		await settle(page);
		await page.evaluate(() => {
			const scroller = document.querySelector('.pdf-viewer-scroller') as HTMLElement;
			scroller.scrollTop = scroller.scrollHeight;
		});
		await settle(page);
		const got = await read(page);
		expect(got.drawn[11]).toBe(true);
		expect(got.drawn[0]).toBe(false);
		expect(got.indicator).toBe('Page 12 of 12');
		await page.close();
	}, 60_000);

	it('caps the fitted width on a desktop and zooms inside its own scroller', async () => {
		const page = await livePage(browser, Harness, FIXTURE, 1440, { src: TWELVE });
		await ready(page);
		await settle(page);
		const fitted = await read(page);
		expect(fitted.frames[0]).toBe(960);
		const zoomIn = page.getByRole('button', { name: 'Zoom in' });
		await zoomIn.click();
		await zoomIn.click();
		await zoomIn.click();
		await settle(page);
		const zoomed = await read(page);
		// Three steps up from fit width: 1.25, 1.5, then 2.
		expect(zoomed.frames[0]).toBe(1920);
		expect(zoomed.scroller.scrollWidth).toBeGreaterThan(zoomed.scroller.width);
		expect(zoomed.pageScrolls).toBe(false);
		expect(zoomed.drawn[0]).toBe(true);
		await page.getByRole('button', { name: 'Fit to width' }).click();
		await settle(page);
		expect((await read(page)).frames[0]).toBe(960);
		await page.close();
	}, 60_000);

	it('shows the host fallback and reports a file that is not a PDF', async () => {
		const notPdf = `data:application/pdf;base64,${Buffer.from('not a pdf').toString('base64')}`;
		const page = await livePage(browser, Harness, FIXTURE, 390, { src: notPdf });
		await ready(page);
		const got = await read(page);
		expect(got.status).toBe('failed');
		expect(got.fallback).toBe(true);
		expect(got.failures).toBe('load');
		expect(got.indicator).toBe('');
		await page.close();
	}, 60_000);
});
