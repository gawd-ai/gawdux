<!--
	A list page as a host writes it: ListSurface's page list in the frame,
	holding flowbite's Table with the house heads (HeadCell), forty rows and
	no class of the library's on the table. flowbite wraps its table in a
	`div.relative.overflow-x-auto` of its own, between the list's scroller and
	the table. The third row is opened: its detail (`data-card="detail"`)
	holds a small table of its own, whose heads belong to its row.
-->
<script lang="ts">
	import { setContext } from 'svelte';
	import {
		Table,
		TableBody,
		TableBodyCell,
		TableBodyRow,
		TableHead,
		TableHeadCell
	} from 'flowbite-svelte';
	import PageFrame from '../../src/lib/primitives/PageFrame.svelte';
	import ListSurface from '../../src/lib/primitives/ListSurface.svelte';
	import HeadCell from '../../src/lib/primitives/HeadCell.svelte';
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

	const rows = Array.from({ length: 40 }, (_, index) => ({
		id: `unit-${index + 1}`,
		name: `Unit ${index + 1}`,
		place: `Depot ${(index % 4) + 1}`,
		version: `0.6.${index}`
	}));
</script>

<div style="height: 600px; display: flex; flex-direction: column">
	<PageFrame bar={slots} aria-label="Page">
		<ListSurface>
			<Table hoverable={true} class="w-full" data-list-table>
				<TableHead>
					<HeadCell label="Device" />
					<HeadCell label="Place" />
					<HeadCell label="Version" />
				</TableHead>
				<TableBody>
					{#each rows as row, index (row.id)}
						<TableBodyRow>
							<TableBodyCell data-card="title" data-label="Device">{row.name}</TableBodyCell>
							<TableBodyCell data-label="Place">{row.place}</TableBodyCell>
							<TableBodyCell data-label="Version">{row.version}</TableBodyCell>
						</TableBodyRow>
						{#if index === 2}
							<TableBodyRow>
								<TableBodyCell colspan={3} data-card="detail">
									<div class="overflow-x-auto" data-detail-scroll>
										<table data-detail-table>
											<thead><tr><th>Step</th><th>Took</th></tr></thead>
											<tbody><tr><td>fetch</td><td>4 s</td></tr></tbody>
										</table>
									</div>
								</TableBodyCell>
							</TableBodyRow>
						{/if}
					{/each}
				</TableBody>
			</Table>
		</ListSurface>
	</PageFrame>
</div>
