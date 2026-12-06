<!--
	A tabbed page in the frame, as an app shell renders it: eight tabs, each an
	icon and a label, and the page's status after the strip (`status`, a
	chip; none when null). `open` names the open tab by its place, as a link
	to that tab opens the page on it.
-->
<script lang="ts">
	import { setContext, untrack } from 'svelte';
	import { TabItem } from 'flowbite-svelte';
	import {
		BatteryOutline,
		CalendarMonthOutline,
		ClockOutline,
		CogOutline,
		GlobeOutline,
		GridOutline,
		ListOutline,
		MapPinAltOutline
	} from 'flowbite-svelte-icons';
	import PageFrame from '../../src/lib/primitives/PageFrame.svelte';
	import PageTabs from '../../src/lib/primitives/PageTabs.svelte';
	import TabTitle from '../../src/lib/primitives/TabTitle.svelte';
	import StatusBadge from '../../src/lib/primitives/StatusBadge.svelte';
	import { createPageCommandBarRegistry } from '../../src/lib/primitives/page-command-bar-registry';
	import {
		PAGE_COMMAND_BAR_CONTEXT,
		PAGE_STATUS_CONTEXT,
		createPageStatusHost,
		type PageCommandBarSlots
	} from '../../src/lib/primitives/page-chrome';

	let { open = 0, status = 'No device' }: { open?: number; status?: string | null } = $props();

	const tabs = [
		{ label: 'Overview', icon: GridOutline },
		{ label: 'Schedule', icon: CalendarMonthOutline },
		{ label: 'Map', icon: MapPinAltOutline },
		{ label: 'Connectivity', icon: GlobeOutline },
		{ label: 'Activity', icon: ListOutline },
		{ label: 'Power', icon: BatteryOutline },
		{ label: 'Admin', icon: CogOutline },
		{ label: 'History', icon: ClockOutline }
	];

	let current = $state(untrack(() => open));

	let slots = $state<PageCommandBarSlots>({ left: null, center: null, right: null });
	setContext(
		PAGE_COMMAND_BAR_CONTEXT,
		createPageCommandBarRegistry((zone, snippet) => {
			slots[zone] = snippet;
		})
	);
	setContext(
		PAGE_STATUS_CONTEXT,
		createPageStatusHost(() => (status ? chip : null))
	);

	/* The test opens a tab by its place, as the page's own control (a link,
	   a tile, the URL) does, without pressing the tab itself. */
	if (typeof window !== 'undefined') {
		(window as unknown as { openPageTab: (index: number) => void }).openPageTab = (index) => {
			current = index;
		};
	}
</script>

{#snippet chip()}
	<StatusBadge color="dark" label={status ?? ''} />
{/snippet}

<div style="height: 600px; display: flex; flex-direction: column">
	<PageFrame bar={slots} aria-label="Page">
		<PageTabs openTab={tabs[current]?.label ?? null}>
			{#each tabs as tab, index (tab.label)}
				<TabItem open={current === index} on:click={() => (current = index)}>
					<TabTitle slot="title" icon={tab.icon} label={tab.label} />
					<p data-body={tab.label}>{tab.label}</p>
				</TabItem>
			{/each}
		</PageTabs>
	</PageFrame>
</div>
