<!--
	A list page holding flowbite's Table as a host writes it, every body cell
	keeping flowbite's own `whitespace-nowrap`: a device's name made of words
	and a sentence (its reason) beside a serial, a version, a pill, a stamp
	and a figure, in forty rows. `wrap` marks the name and the reason cells
	`.cell-wrap`; without it they stay on one line and the table is wider
	than the list at a desk.
-->
<script lang="ts">
	import { setContext } from 'svelte';
	import { Table, TableBody, TableBodyCell, TableBodyRow, TableHead } from 'flowbite-svelte';
	import PageFrame from '../../src/lib/primitives/PageFrame.svelte';
	import ListSurface from '../../src/lib/primitives/ListSurface.svelte';
	import HeadCell from '../../src/lib/primitives/HeadCell.svelte';
	import StatusBadge from '../../src/lib/primitives/StatusBadge.svelte';
	import { createPageCommandBarRegistry } from '../../src/lib/primitives/page-command-bar-registry';
	import { PAGE_COMMAND_BAR_CONTEXT, type PageCommandBarSlots } from '../../src/lib/primitives/page-chrome';

	let { wrap = false }: { wrap?: boolean } = $props();

	let slots = $state<PageCommandBarSlots>({ left: null, center: null, right: null });
	setContext(
		PAGE_COMMAND_BAR_CONTEXT,
		createPageCommandBarRegistry((zone, snippet) => {
			slots[zone] = snippet;
		})
	);

	const rows = Array.from({ length: 40 }, (_, index) => ({
		id: `unit-${index + 1}`,
		name: index % 2 === 0 ? 'East depot gateway behind the Peplink balance' : `Unit ${index + 1}`,
		reason: 'Waiting for its window, which opens on Tuesday at 02:00',
		serial: `XE300-0000000000${String(index + 10)}`,
		version: '0.6.16.420',
		stamp: '2026-12-07 06:40 EST',
		download: '5.41 MB'
	}));
	const wrapped = $derived(wrap ? 'cell-wrap' : '');
</script>

<div style="height: 700px; display: flex; flex-direction: column">
	<PageFrame bar={slots} aria-label="Page">
		<ListSurface>
			<Table hoverable={true} class="w-full" data-list-table>
				<TableHead>
					<HeadCell label="Device" />
					<HeadCell label="Reason" />
					<HeadCell label="Serial" />
					<HeadCell label="Version" />
					<HeadCell label="Connection" />
					<HeadCell label="Last seen" />
					<HeadCell label="Download" />
				</TableHead>
				<TableBody>
					{#each rows as row (row.id)}
						<TableBodyRow>
							<TableBodyCell data-card="title" data-label="Device" class={wrapped}><span data-cell="name">{row.name}</span></TableBodyCell>
							<TableBodyCell data-label="Reason" class={wrapped}><span data-cell="reason">{row.reason}</span></TableBodyCell>
							<TableBodyCell data-label="Serial"><span class="font-mono" data-cell="serial">{row.serial}</span></TableBodyCell>
							<TableBodyCell data-label="Version"><span data-cell="version">{row.version}</span></TableBodyCell>
							<TableBodyCell data-label="Connection"><span data-cell="pill"><StatusBadge color="green" label="Online" /></span></TableBodyCell>
							<TableBodyCell data-label="Last seen"><span data-cell="stamp">{row.stamp}</span></TableBodyCell>
							<TableBodyCell data-label="Download" class="text-right"><span data-cell="figure">{row.download}</span></TableBodyCell>
						</TableBodyRow>
					{/each}
				</TableBody>
			</Table>
		</ListSurface>
	</PageFrame>
</div>
