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
export declare const PDF_ZOOM_STEPS: readonly [0.5, 0.67, 0.8, 1, 1.25, 1.5, 2, 2.5, 3];
export declare const PDF_ZOOM_MIN: 0.5;
export declare const PDF_ZOOM_MAX: 1 | 2 | 3 | 0.5 | 0.67 | 0.8 | 1.25 | 1.5 | 2.5;
/** The next step above (1) or below (-1) `current`; stays put at either end. */
export declare function stepPdfZoom(current: number, direction: 1 | -1): number;
/**
 * The width a page is drawn at for "fit width": the scroller's inner width
 * less a gutter on each side, never narrower than 160px and never wider
 * than `maxWidth`.
 */
export declare function pdfFitWidth(containerWidth: number, gutter: number, maxWidth: number): number;
/** A page's drawn box in CSS pixels at `zoom`, keeping the page's proportions. */
export declare function pdfPageBox(fitWidth: number, zoom: number, page: {
    width: number;
    height: number;
}): {
    width: number;
    height: number;
};
/**
 * The page a reader is on: the one showing the largest share of itself in
 * the scroller, the lowest number on a tie, `fallback` when none shows.
 */
export declare function pdfPageInView(visible: ReadonlyMap<number, number>, fallback: number): number;
/** Device pixels per CSS pixel for a page's canvas: 1 to 2, so a long document stays in memory. */
export declare function pdfCanvasRatio(devicePixelRatio: number | undefined): number;
