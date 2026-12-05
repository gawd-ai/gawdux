<!--
	A page on EditablePageScaffold's surface, in the frame, with an act in the
	command bar, at a fixed height. `content="flow"` stacks cards taller than
	the frame (a settings or status page); `content="fill"` gives the body one
	child that fills the height and scrolls its own rows (a list or a reader).
-->
<script lang="ts">
	import { setContext } from 'svelte';
	import PageFrame from '../../src/lib/primitives/PageFrame.svelte';
	import EditablePageScaffold from '../../src/lib/primitives/EditablePageScaffold.svelte';
	import PageCommandBarCenter from '../../src/lib/primitives/PageCommandBarCenter.svelte';
	import { createPageCommandBarRegistry } from '../../src/lib/primitives/page-command-bar-registry';
	import {
		PAGE_COMMAND_BAR_CONTEXT,
		type PageCommandBarSlots
	} from '../../src/lib/primitives/page-chrome';

	let { content = 'flow' }: { content?: 'flow' | 'fill' } = $props();

	let slots = $state<PageCommandBarSlots>({ left: null, center: null, right: null });
	setContext(
		PAGE_COMMAND_BAR_CONTEXT,
		createPageCommandBarRegistry((zone, snippet) => {
			slots[zone] = snippet;
		})
	);
</script>

<div style="height: 600px; display: flex; flex-direction: column">
	<PageFrame bar={slots} aria-label="Page">
		<EditablePageScaffold surface>
			{#if content === 'flow'}
				<div data-flow style="display: grid; gap: 16px">
					{#each Array.from({ length: 10 }, (_, index) => index + 1) as card (card)}
						<section data-card style="height: 120px; border: 1px solid #cbd5e1">Card {card}</section>
					{/each}
				</div>
			{:else}
				<div data-fill style="flex: 1 1 auto; min-height: 0; overflow: auto">
					<div style="height: 2000px">Rows</div>
				</div>
			{/if}
		</EditablePageScaffold>
		<PageCommandBarCenter><button type="button">Save</button></PageCommandBarCenter>
	</PageFrame>
</div>
