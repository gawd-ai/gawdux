import type { Snippet } from 'svelte';
import { type PdfViewerFailure } from './pdf-viewer.js';
type $$ComponentProps = {
    /** The document's URL (same origin, or a CORS-enabled one with `withCredentials`). */
    src: string;
    /** The document's name, for the screen reader ("Supply agreement, version 3"). */
    label: string;
    /** URL of pdf.js's `pdf.worker.mjs`, served by the host. Without it a host must provide `globalThis.pdfjsWorker`. */
    workerSrc?: string;
    /** pdf.js resource locations the host serves, for documents that need them. */
    resources?: {
        cMapUrl?: string;
        standardFontDataUrl?: string;
        wasmUrl?: string;
        iccUrl?: string;
    };
    /** Let pdf.js fetch the file in ranges. Off by default. */
    rangeRequests?: boolean;
    withCredentials?: boolean;
    /** The widest a page is drawn at "fit width", in CSS pixels. */
    maxPageWidth?: number;
    onload?: (detail: {
        pages: number;
    }) => void;
    onerror?: (failure: PdfViewerFailure) => void;
    /** What the viewer shows in place of a document it cannot load. */
    failure?: Snippet;
    className?: string;
};
declare const PdfViewer: import("svelte").Component<$$ComponentProps, {}, "">;
type PdfViewer = ReturnType<typeof PdfViewer>;
export default PdfViewer;
