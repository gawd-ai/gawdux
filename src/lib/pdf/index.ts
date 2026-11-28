export { default as PdfViewer } from './PdfViewer.svelte';
export type { PdfViewerFailure } from './pdf-viewer.js';
export {
	PDF_ZOOM_STEPS,
	PDF_ZOOM_MIN,
	PDF_ZOOM_MAX,
	stepPdfZoom,
	pdfFitWidth,
	pdfPageBox,
	pdfPageInView,
	pdfCanvasRatio
} from './pdf-viewer.js';
