<!--
	Empty values as hosts draw them: EmptyValue after words in the body's
	face and in a readout's monospace face at three sizes, each line with a
	probe at its baseline; a ReadonlyField with no value; and a phone card's
	cell holding EmptyValue in a readout, as a register in a card draws one.
	The mark is the host's own placeholder (an em dash).
-->
<script lang="ts">
	import { Table, TableBody, TableBodyCell, TableBodyRow, TableHead, TableHeadCell } from 'flowbite-svelte';
	import EmptyValue from '../../src/lib/primitives/EmptyValue.svelte';
	import ReadonlyField from '../../src/lib/primitives/ReadonlyField.svelte';
	import TableContainer from '../../src/lib/primitives/TableContainer.svelte';

	const DASH = '\u2014';
	const LINES = [
		{ face: 'sans', size: 12 },
		{ face: 'sans', size: 14 },
		{ face: 'sans', size: 16 },
		{ face: 'mono', size: 12 },
		{ face: 'mono', size: 14 },
		{ face: 'mono', size: 16 }
	];
</script>

<div class="card-container" style="width: 360px; margin: 8px">
	<div class="card-content" style="display: grid; gap: 8px">
		{#each LINES as line (`${line.face}-${line.size}`)}
			<p data-line={`${line.face}-${line.size}`} class={line.face === 'mono' ? 'font-mono' : ''} style={`font-size: ${line.size}px; margin: 0`}>
				<span>Required by </span><span data-probe style="display: inline-block; width: 0; height: 0"></span><EmptyValue mark={DASH} />
			</p>
		{/each}
		<ReadonlyField label="Soak after everyone" value={null} />
		<ReadonlyField label="Window" value={null} emptyText="Not set" />
		<TableContainer fill={false} className="responsive-card-table">
			<Table class="w-full">
				<TableHead><TableHeadCell>Release</TableHeadCell><TableHeadCell>Required by</TableHeadCell></TableHead>
				<TableBody>
					<TableBodyRow>
						<TableBodyCell data-card="title">0.6.15.400</TableBodyCell>
						<TableBodyCell data-label="Required by" data-line="cell"
							><span class="font-mono"
								><span data-probe style="display: inline-block; width: 0; height: 0"></span><EmptyValue mark={DASH} /></span
							></TableBodyCell
						>
					</TableBodyRow>
				</TableBody>
			</Table>
		</TableContainer>
	</div>
</div>
