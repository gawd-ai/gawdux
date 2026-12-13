<!--
	A register in a tab with a standing notice that explains a column, as a
	host writes it: ListSurface with its notice, compact or not
	(`noticeCompact`), over a table that reads as cards on a phone.
-->
<script lang="ts">
	import { Table, TableBody, TableBodyCell, TableBodyRow, TableHead, TableHeadCell } from 'flowbite-svelte';
	import ListSurface from '../../src/lib/primitives/ListSurface.svelte';

	let { compact = false }: { compact?: boolean } = $props();
	const ROWS = [
		{ id: 'a', name: 'North door', share: '40%' },
		{ id: 'b', name: 'Camera 4', share: '12%' }
	];
</script>

<div style="padding: 16px">
	<ListSurface
		mode="tab"
		notice="Share is each item's part of this month's total, counted when the month closes."
		noticeTone="info"
		noticeCompact={compact}
	>
		<Table>
			<TableHead><TableHeadCell>Name</TableHeadCell><TableHeadCell>Share</TableHeadCell></TableHead>
			<TableBody>
				{#each ROWS as row (row.id)}
					<TableBodyRow>
						<TableBodyCell data-card="title" data-label="Name">{row.name}</TableBodyCell>
						<TableBodyCell data-label="Share">{row.share}</TableBodyCell>
					</TableBodyRow>
				{/each}
			</TableBody>
		</Table>
	</ListSurface>
</div>
