<!--
	A tabbed page in the frame whose open tab is taller than the panel, with
	flowbite's Toggle as a host writes it at the tab's end, below the fold:
	its checkbox is `sr-only` (absolutely positioned) in a label that is not
	positioned, so the box it is placed against is the first positioned box
	above it. A link above it takes the focus first.
-->
<script lang="ts">
	import { setContext } from 'svelte';
	import { TabItem, Toggle } from 'flowbite-svelte';
	import { ClockOutline, GridOutline } from 'flowbite-svelte-icons';
	import PageFrame from '../../src/lib/primitives/PageFrame.svelte';
	import PageTabs from '../../src/lib/primitives/PageTabs.svelte';
	import TabTitle from '../../src/lib/primitives/TabTitle.svelte';
	import { createPageCommandBarRegistry } from '../../src/lib/primitives/page-command-bar-registry';
	import {
		PAGE_COMMAND_BAR_CONTEXT,
		type PageCommandBarSlots
	} from '../../src/lib/primitives/page-chrome';

	let slots = $state<PageCommandBarSlots>({ left: null, center: null, right: null });
	setContext(
		PAGE_COMMAND_BAR_CONTEXT,
		createPageCommandBarRegistry((zone, snippet) => {
			slots[zone] = snippet;
		})
	);
	let allowed = $state(false);
</script>

<div style="height: 600px; display: flex; flex-direction: column">
	<PageFrame bar={slots} aria-label="Page">
		<PageTabs openTab="Overview">
			<TabItem open={true}>
				<TabTitle slot="title" icon={GridOutline} label="Overview" />
				<a href="#top" data-first>First</a>
				<div style="height: 1400px" data-tall>Settings</div>
				<Toggle bind:checked={allowed} data-toggle>Allow upgrades over LTE</Toggle>
			</TabItem>
			<TabItem>
				<TabTitle slot="title" icon={ClockOutline} label="History" />
				<p>History</p>
			</TabItem>
		</PageTabs>
	</PageFrame>
</div>
