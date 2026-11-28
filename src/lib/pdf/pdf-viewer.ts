/**
 * The PDF viewer's arithmetic, apart from the browser so it can be tested on
 * its own: zoom steps, the width a page is drawn at, the page in view and the
 * canvas resolution.
 */

/** What `onerror` receives. `load`: the document could not be opened; `render`: a page could not be drawn. */
export interface PdfViewerFailure {
	kind: 'load' | 'render';
	message: string;
}

/** Zoom factors relative to the fitted width. 1 is "fit width". */
export const PDF_ZOOM_STEPS = [0.5, 0.67, 0.8, 1, 1.25, 1.5, 2, 2.5, 3] as const;
export const PDF_ZOOM_MIN = PDF_ZOOM_STEPS[0];
export const PDF_ZOOM_MAX = PDF_ZOOM_STEPS[PDF_ZOOM_STEPS.length - 1];

/** The next step above (1) or below (-1) `current`; stays put at either end. */
export function stepPdfZoom(current: number, direction: 1 | -1): number {
	if (direction > 0) return PDF_ZOOM_STEPS.find((step) => step > current + 1e-6) ?? PDF_ZOOM_MAX;
	return [...PDF_ZOOM_STEPS].reverse().find((step) => step < current - 1e-6) ?? PDF_ZOOM_MIN;
}

/**
 * The width a page is drawn at for "fit width": the scroller's inner width
 * less a gutter on each side, never narrower than 160px and never wider
 * than `maxWidth`.
 */
export function pdfFitWidth(containerWidth: number, gutter: number, maxWidth: number): number {
	const room = Math.floor(containerWidth - 2 * gutter);
	return Math.max(160, Math.min(maxWidth, room));
}

/** A page's drawn box in CSS pixels at `zoom`, keeping the page's proportions. */
export function pdfPageBox(
	fitWidth: number,
	zoom: number,
	page: { width: number; height: number }
): { width: number; height: number } {
	const width = Math.round(fitWidth * zoom);
	return { width, height: Math.round((width * page.height) / Math.max(page.width, 1)) };
}

/**
 * The page a reader is on: the one showing the largest share of itself in
 * the scroller, the lowest number on a tie, `fallback` when none shows.
 */
export function pdfPageInView(visible: ReadonlyMap<number, number>, fallback: number): number {
	let best = fallback;
	let share = 0;
	for (const [page, ratio] of [...visible.entries()].sort((a, b) => a[0] - b[0])) {
		if (ratio > share + 1e-6) {
			best = page;
			share = ratio;
		}
	}
	return best;
}

/** Device pixels per CSS pixel for a page's canvas: 1 to 2, so a long document stays in memory. */
export function pdfCanvasRatio(devicePixelRatio: number | undefined): number {
	const ratio = Number.isFinite(devicePixelRatio) ? (devicePixelRatio as number) : 1;
	return Math.min(2, Math.max(1, ratio));
}
