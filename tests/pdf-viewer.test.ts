import { describe, expect, it } from 'vitest';
import {
	PDF_ZOOM_MAX,
	PDF_ZOOM_MIN,
	pdfCanvasRatio,
	pdfFitWidth,
	pdfPageBox,
	pdfPageInView,
	stepPdfZoom
} from '../src/lib/pdf/pdf-viewer';

describe('PDF viewer arithmetic', () => {
	it('steps zoom through the scale and stops at either end', () => {
		expect(stepPdfZoom(1, 1)).toBe(1.25);
		expect(stepPdfZoom(1, -1)).toBe(0.8);
		expect(stepPdfZoom(1.1, 1)).toBe(1.25);
		expect(stepPdfZoom(1.1, -1)).toBe(1);
		expect(stepPdfZoom(PDF_ZOOM_MAX, 1)).toBe(PDF_ZOOM_MAX);
		expect(stepPdfZoom(PDF_ZOOM_MIN, -1)).toBe(PDF_ZOOM_MIN);
	});

	it('fits the width less its gutters, within its bounds', () => {
		expect(pdfFitWidth(390, 12, 960)).toBe(366);
		expect(pdfFitWidth(1440, 12, 960)).toBe(960);
		expect(pdfFitWidth(100, 12, 960)).toBe(160);
	});

	it('keeps a page in proportion at any zoom', () => {
		expect(pdfPageBox(366, 1, { width: 612, height: 792 })).toEqual({ width: 366, height: 474 });
		expect(pdfPageBox(366, 2, { width: 842, height: 595 })).toEqual({ width: 732, height: 517 });
	});

	it('names the page showing most of itself, the lowest on a tie', () => {
		expect(pdfPageInView(new Map([[1, 0.2], [2, 0.9], [3, 0.4]]), 1)).toBe(2);
		expect(pdfPageInView(new Map([[4, 0.5], [3, 0.5]]), 1)).toBe(3);
		expect(pdfPageInView(new Map(), 7)).toBe(7);
	});

	it('draws canvases at one to two device pixels per CSS pixel', () => {
		expect(pdfCanvasRatio(3)).toBe(2);
		expect(pdfCanvasRatio(0.5)).toBe(1);
		expect(pdfCanvasRatio(undefined)).toBe(1);
		expect(pdfCanvasRatio(1.5)).toBe(1.5);
	});
});
