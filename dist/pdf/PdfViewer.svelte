<!-- A PDF read in the page. The host gives the document's URL and the URL of
     pdf.js's worker. Pages draw as they come near the view, are released when
     they move far from it, and fit the viewer's width; zoom goes in steps from
     half to three times that width. On a phone the controls are 44px targets.
     The viewer has no download, print or text selection of its own: what a
     reader may take away is the host's decision, offered outside the viewer.
     A document that cannot be loaded shows `failure` (a host's download link,
     for one) and calls `onerror`.

     pdf.js (`pdfjs-dist` 6.5 or later, an optional peer of this subpath) is
     loaded in the browser only. By default the whole file is fetched in one
     request, so a host that produces each copy on request (a stamped copy)
     never receives range requests; `rangeRequests` turns them back on. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ZoomInOutline, ZoomOutOutline, ExpandOutline } from 'flowbite-svelte-icons';
	import IconButton from '../primitives/IconButton.svelte';
	import {
		PDF_ZOOM_MAX,
		PDF_ZOOM_MIN,
		pdfCanvasRatio,
		pdfFitWidth,
		pdfPageBox,
		pdfPageInView,
		stepPdfZoom,
		type PdfViewerFailure
	} from './pdf-viewer.js';

	type PdfJs = typeof import('pdfjs-dist');
	type PdfDocument = Awaited<ReturnType<PdfJs['getDocument']>['promise']>;
	type PdfPage = Awaited<ReturnType<PdfDocument['getPage']>>;
	type RenderTask = ReturnType<PdfPage['render']>;

	let {
		src,
		label,
		workerSrc,
		resources = {},
		rangeRequests = false,
		withCredentials = false,
		maxPageWidth = 960,
		onload,
		onerror,
		failure,
		className = ''
	}: {
		/** The document's URL (same origin, or a CORS-enabled one with `withCredentials`). */
		src: string;
		/** The document's name, for the screen reader ("Supply agreement, version 3"). */
		label: string;
		/** URL of pdf.js's `pdf.worker.mjs`, served by the host. Without it a host must provide `globalThis.pdfjsWorker`. */
		workerSrc?: string;
		/** pdf.js resource locations the host serves, for documents that need them. */
		resources?: { cMapUrl?: string; standardFontDataUrl?: string; wasmUrl?: string; iccUrl?: string };
		/** Let pdf.js fetch the file in ranges. Off by default. */
		rangeRequests?: boolean;
		withCredentials?: boolean;
		/** The widest a page is drawn at "fit width", in CSS pixels. */
		maxPageWidth?: number;
		onload?: (detail: { pages: number }) => void;
		onerror?: (failure: PdfViewerFailure) => void;
		/** What the viewer shows in place of a document it cannot load. */
		failure?: Snippet;
		className?: string;
	} = $props();

	const GUTTER = 12;

	let scroller = $state<HTMLDivElement>();
	let status = $state<'loading' | 'ready' | 'failed'>('loading');
	let pageSizes = $state<Array<{ width: number; height: number }>>([]);
	let zoom = $state(1);
	let current = $state(1);
	let containerWidth = $state(0);

	const canvases: Array<HTMLCanvasElement | undefined> = [];
	const frames: Array<HTMLDivElement | undefined> = [];
	let doc: PdfDocument | null = null;
	let proxies: PdfPage[] = [];
	const near = new Set<number>();
	const shown = new Map<number, number>();
	const drawn = new Map<number, string>();
	const tasks = new Map<number, RenderTask>();

	const fit = $derived(pdfFitWidth(containerWidth, GUTTER, maxPageWidth));
	const boxes = $derived(pageSizes.map((size) => pdfPageBox(fit, zoom, size)));

	function fail(kind: PdfViewerFailure['kind'], problem: unknown) {
		const message = problem instanceof Error ? problem.message : String(problem);
		if (kind === 'load') status = 'failed';
		onerror?.({ kind, message });
	}

	function release(index: number) {
		tasks.get(index)?.cancel();
		tasks.delete(index);
		drawn.delete(index);
		const canvas = canvases[index];
		if (canvas) {
			canvas.width = 0;
			canvas.height = 0;
			canvas.removeAttribute('data-drawn');
		}
	}

	async function draw(index: number) {
		const page = proxies[index];
		const canvas = canvases[index];
		const box = boxes[index];
		if (!page || !canvas || !box) return;
		const ratio = pdfCanvasRatio(globalThis.devicePixelRatio);
		const key = `${box.width}x${ratio}`;
		if (drawn.get(index) === key) return;
		tasks.get(index)?.cancel();
		const viewport = page.getViewport({ scale: (box.width / page.getViewport({ scale: 1 }).width) * ratio });
		canvas.width = Math.floor(viewport.width);
		canvas.height = Math.floor(viewport.height);
		const task = page.render({ canvas, viewport });
		tasks.set(index, task);
		drawn.set(index, key);
		try {
			await task.promise;
			if (tasks.get(index) === task) canvas.setAttribute('data-drawn', key);
		} catch (problem) {
			if (problem instanceof Error && problem.name === 'RenderingCancelledException') return;
			drawn.delete(index);
			fail('render', problem);
		} finally {
			if (tasks.get(index) === task) tasks.delete(index);
		}
	}

	function drawNear() {
		for (const index of near) void draw(index);
	}

	// Load (and reload when the address changes).
	$effect(() => {
		const address = src;
		let cancelled = false;
		let loading: ReturnType<PdfJs['getDocument']> | null = null;
		status = 'loading';
		pageSizes = [];
		current = 1;
		(async () => {
			try {
				const pdfjs: PdfJs = await import('pdfjs-dist/legacy/build/pdf.mjs');
				if (workerSrc) pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
				loading = pdfjs.getDocument({
					url: address,
					withCredentials,
					disableRange: !rangeRequests,
					disableStream: !rangeRequests,
					disableAutoFetch: !rangeRequests,
					...resources
				});
				const opened = await loading.promise;
				if (cancelled) return;
				const pages: PdfPage[] = [];
				for (let number = 1; number <= opened.numPages; number++) pages.push(await opened.getPage(number));
				if (cancelled) return;
				doc = opened;
				proxies = pages;
				pageSizes = pages.map((page) => {
					const viewport = page.getViewport({ scale: 1 });
					return { width: viewport.width, height: viewport.height };
				});
				status = 'ready';
				onload?.({ pages: pages.length });
			} catch (problem) {
				if (!cancelled) fail('load', problem);
			}
		})();
		return () => {
			cancelled = true;
			for (const index of [...tasks.keys()]) release(index);
			near.clear();
			shown.clear();
			proxies = [];
			void loading?.destroy();
			doc = null;
		};
	});

	// The scroller's width decides "fit width".
	$effect(() => {
		const element = scroller;
		if (!element) return;
		const observer = new ResizeObserver(([entry]) => {
			if (entry) containerWidth = entry.contentRect.width;
		});
		observer.observe(element);
		containerWidth = element.clientWidth;
		return () => observer.disconnect();
	});

	// Which pages are near the view (draw them) and which one the reader is on.
	$effect(() => {
		const element = scroller;
		const count = status === 'ready' ? pageSizes.length : 0;
		if (!element || count === 0) return;
		const nearby = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const index = Number((entry.target as HTMLElement).dataset.pageIndex);
					if (entry.isIntersecting) {
						near.add(index);
						void draw(index);
					} else {
						near.delete(index);
						release(index);
					}
				}
			},
			{ root: element, rootMargin: '150% 0px' }
		);
		const inView = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const number = Number((entry.target as HTMLElement).dataset.pageIndex) + 1;
					if (entry.intersectionRatio > 0) shown.set(number, entry.intersectionRatio);
					else shown.delete(number);
				}
				current = pdfPageInView(shown, current);
			},
			{ root: element, threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] }
		);
		for (const frame of frames.slice(0, count)) {
			if (!frame) continue;
			nearby.observe(frame);
			inView.observe(frame);
		}
		return () => {
			nearby.disconnect();
			inView.disconnect();
		};
	});

	// A new width or zoom redraws the pages near the view.
	$effect(() => {
		void boxes;
		if (status === 'ready') queueMicrotask(drawNear);
	});

	function zoomBy(direction: 1 | -1) {
		zoom = stepPdfZoom(zoom, direction);
	}
</script>

<div
	class="pdf-viewer flex h-full min-h-0 flex-col bg-gray-100 dark:bg-gray-900 {className}"
	role="region"
	aria-label={label}
	data-status={status}
>
	<div
		class="pdf-viewer-bar flex shrink-0 items-center justify-between gap-2 border-b border-gray-200 bg-white px-2 py-1 dark:border-gray-700 dark:bg-gray-800"
	>
		<span class="pdf-viewer-page text-sm text-gray-600 tabular-nums dark:text-gray-300" aria-live="polite">
			{#if status === 'ready'}Page {current} of {pageSizes.length}{:else if status === 'loading'}Loading document{/if}
		</span>
		<div class="flex items-center gap-1">
			<IconButton
				icon={ZoomOutOutline}
				size="md"
				label="Zoom out"
				disabled={status !== 'ready' || zoom <= PDF_ZOOM_MIN}
				onclick={() => zoomBy(-1)}
			/>
			<IconButton
				icon={ExpandOutline}
				size="md"
				label="Fit to width"
				disabled={status !== 'ready' || zoom === 1}
				onclick={() => (zoom = 1)}
			/>
			<IconButton
				icon={ZoomInOutline}
				size="md"
				label="Zoom in"
				disabled={status !== 'ready' || zoom >= PDF_ZOOM_MAX}
				onclick={() => zoomBy(1)}
			/>
		</div>
	</div>
	<div bind:this={scroller} class="pdf-viewer-scroller min-h-0 flex-1 overflow-auto">
		{#if status === 'failed'}
			<div class="pdf-viewer-failure p-4 text-sm text-gray-700 dark:text-gray-200">
				{#if failure}{@render failure()}{:else}This document cannot be shown here.{/if}
			</div>
		{:else}
			<div class="pdf-viewer-pages flex w-max min-w-full flex-col items-center gap-3 py-3" style:padding-inline="{GUTTER}px">
				{#each boxes as box, index (index)}
					<div
						bind:this={frames[index]}
						class="pdf-viewer-frame shrink-0 bg-white ring-1 ring-gray-200 dark:ring-gray-700"
						style:width="{box.width}px"
						style:height="{box.height}px"
						data-page-index={index}
						role="img"
						aria-label="Page {index + 1} of {boxes.length}"
					>
						<canvas bind:this={canvases[index]} class="block h-full w-full" aria-hidden="true"></canvas>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>
