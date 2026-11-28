<!--
	A PDF viewer in a box of a fixed height, as a host's document page holds
	it. pdf.js's worker runs in the page (globalThis.pdfjsWorker), so the
	harness needs no worker file. Failures are written on the box for the test
	to read.
-->
<script lang="ts">
	import * as pdfjsWorker from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
	import PdfViewer from '../../src/lib/pdf/PdfViewer.svelte';

	(globalThis as { pdfjsWorker?: unknown }).pdfjsWorker = pdfjsWorker;

	let { src, height = 600 }: { src: string; height?: number } = $props();
	let failures = $state<string[]>([]);
	let pages = $state(0);
</script>

<div data-box style="height: {height}px" data-failures={failures.join('|')} data-pages={pages}>
	<PdfViewer
		{src}
		label="Sample document"
		onload={(detail) => (pages = detail.pages)}
		onerror={(failure) => (failures = [...failures, failure.kind])}
	>
		{#snippet failure()}<a data-fallback href="#download">Download the document</a>{/snippet}
	</PdfViewer>
</div>
