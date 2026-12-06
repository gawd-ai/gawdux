<!--
	A page's acts in every zone of the command bar, as an app shell wires the
	bar (PageCommandBarZones handed to PageFrame): in the left zone a button
	and a link, in the center Flowbite's button and link (the house's acts)
	and a button holding a small glyph alone, in the right zone a link beside
	the list's pagination, whose chevrons are the pill's, not acts.
-->
<script lang="ts">
	import { setContext } from 'svelte';
	import { Button } from 'flowbite-svelte';
	import PageFrame from '../../src/lib/primitives/PageFrame.svelte';
	import PageCommandBar from '../../src/lib/primitives/PageCommandBar.svelte';
	import PageCommandBarCenter from '../../src/lib/primitives/PageCommandBarCenter.svelte';
	import PageCommandBarRight from '../../src/lib/primitives/PageCommandBarRight.svelte';
	import ListPaginationNav from '../../src/lib/primitives/ListPaginationNav.svelte';
	import { PAGE_COMMAND_BAR_CONTEXT } from '../../src/lib/primitives/page-chrome';
	import { PageCommandBarZones } from '../../src/lib/primitives/page-command-bar-zones.svelte';

	const bar = new PageCommandBarZones();
	setContext(PAGE_COMMAND_BAR_CONTEXT, bar.context);
</script>

<PageFrame {bar} aria-label="Page">
	<div data-testid="page">page content</div>
	<PageCommandBar>
		<button type="button" class="text-sm">Back</button>
		<a href="/map" class="text-sm">Open map</a>
	</PageCommandBar>
	<PageCommandBarCenter>
		<Button color="alternative" size="sm">Edit</Button>
		<Button href="/export" color="alternative" size="sm">Export</Button>
		<button type="button" class="text-sm" aria-label="Close">
			<svg class="h-3 w-3" viewBox="0 0 12 12" aria-hidden="true">
				<path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.5" />
			</svg>
		</button>
	</PageCommandBarCenter>
	<PageCommandBarRight>
		<a href="/help" class="text-sm">Help</a>
		<ListPaginationNav total={120} currentPage={2} totalPages={3} />
	</PageCommandBarRight>
</PageFrame>
