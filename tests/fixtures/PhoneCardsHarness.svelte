<!--
	Registers in a detail page's tab and a list at the compact width.
	- a DataTable with a header (its title and a count), a ReadonlyField
	  above it on the same tab, and cells that hold a value, a badge-like
	  word and a figure;
	- a DataTable whose second row is opened: a chevron at the card's end
	  (`data-card="end"`) and, in a row of its own after it, its detail (a
	  cell spanning the columns, `data-card="detail"`), tinted and ruled as a
	  host draws one;
	- a register whose rows are named by a link (`.row-link` in the
	  `data-card="title"` cell), each with a chevron at the card's end and
	  a button in its last cell;
	- a list with bare text, a secondary line, a long label, a long value
	  and full-width controls.
-->
<script lang="ts">
	import { TableBodyCell } from 'flowbite-svelte';
	import DataTable from '../../src/lib/primitives/DataTable.svelte';
	import ReadonlyField from '../../src/lib/primitives/ReadonlyField.svelte';
	import type { DataTableColumn } from '../../src/lib/primitives/data-table';

	type Vehicle = { id: string; name: string; units: string; allowed: string; release: string };
	const VEHICLES: Vehicle[] = [
		{ id: 'b1', name: 'Bus 01', units: '1 unit', allowed: 'Allowed', release: '4.15 MB' },
		{ id: 's2', name: 'Shuttle 02', units: '2 units', allowed: 'Not allowed', release: '4.15 MB' }
	];
	const LTE: DataTableColumn[] = [
		{ key: 'name', label: 'Vehicle' },
		{ key: 'units', label: 'Units' },
		{ key: 'allowed', label: 'Upgrades over LTE' },
		{ key: 'release', label: 'Newest release' }
	];

	type Line = { id: string; kind: 'unit' | 'detail'; name: string; ring: string; open?: boolean };
	const LINES: Line[] = [
		{ id: 'a', kind: 'unit', name: 'depot-2', ring: 'Canary' },
		{ id: 'b', kind: 'unit', name: 'Field unit', ring: 'Second ring', open: true },
		{ id: 'b-detail', kind: 'detail', name: 'Field unit', ring: '' },
		{ id: 'c', kind: 'unit', name: 'Arena', ring: 'Everyone' }
	];
	const UNITS: DataTableColumn[] = [
		{ key: 'open', label: '' },
		{ key: 'name', label: 'Device' },
		{ key: 'ring', label: 'Ring' }
	];

	type Doc = { id: string; name: string; kind: string };
	const DOCS: Doc[] = [
		{ id: 'd1', name: 'Lease', kind: 'Contract' },
		{ id: 'd2', name: 'Inspection report for the north depot, second floor, with the electrical survey, the roof survey and the fire safety findings of the spring visit', kind: 'Report' }
	];
	const DOC_COLUMNS: DataTableColumn[] = [
		{ key: 'open', label: '' },
		{ key: 'name', label: 'Document' },
		{ key: 'kind', label: 'Kind' },
		{ key: 'act', label: '' }
	];
</script>

<div class="scroll-surface" style="display: grid; gap: 16px">
	<ReadonlyField label="Canary devices" value="depot-2" />
	<DataTable title="Upgrades over LTE" columns={LTE} rows={VEHICLES} rowKey={(v) => v.id} className="responsive-card-table">
		{#snippet header()}
			<span class="text-[11px]">1 of 2 allowed</span>
		{/snippet}
		{#snippet cell(vehicle, column)}
			{#if column.key === 'name'}
				<span data-name>{vehicle.name}</span>
			{:else if column.key === 'units'}
				{vehicle.units}
			{:else if column.key === 'allowed'}
				{vehicle.allowed}
			{:else}
				{vehicle.release}
			{/if}
		{/snippet}
	</DataTable>
	<DataTable title="Devices" columns={UNITS} rows={LINES} rowKey={(line) => line.id} className="responsive-card-table">
		{#snippet row(line)}
			{#if line.kind === 'unit'}
				<TableBodyCell data-card="end" class="w-8">
					<button type="button" aria-expanded={line.open ?? false} aria-label={`Show ${line.name}`}>›</button>
				</TableBodyCell>
				<TableBodyCell data-card="title" data-label="Device"><span data-unit={line.id}>{line.name}</span></TableBodyCell>
				<TableBodyCell data-label="Ring">{line.ring}</TableBodyCell>
			{:else}
				<TableBodyCell colspan={3} data-card="detail" class="whitespace-normal bg-gray-50 p-0 dark:bg-gray-900">
					<pre data-detail class="border-l-2 border-blue-500 py-2 pl-5 pr-4 text-[11px]">fetch ok
swap ok
health ok</pre>
				</TableBodyCell>
			{/if}
		{/snippet}
	</DataTable>
	<DataTable title="Documents" columns={DOC_COLUMNS} rows={DOCS} rowKey={(doc) => doc.id} className="responsive-card-table">
		{#snippet row(doc)}
			<TableBodyCell data-card="end" class="w-8">
				<button type="button" data-end aria-label={`Show ${doc.name}`}>›</button>
			</TableBodyCell>
			<TableBodyCell data-card="title" data-label="Document">
				<a class="row-link" href={`#${doc.id}`} data-doc={doc.id}>{doc.name}</a>
			</TableBodyCell>
			<TableBodyCell data-label="Kind" data-kind>{doc.kind}</TableBodyCell>
			<TableBodyCell><button type="button" data-act>Download</button></TableBodyCell>
		{/snippet}
	</DataTable>
	<div class="list-table-scroll">
		<table>
			<tbody>
				<tr data-fields>
					<td data-label="Visits" class="text-right">12</td>
					<td data-label="Last event" data-card="wide">Inspection completed at the south entrance to the depot
						<span class="block">Follow-up scheduled</span>
					</td>
					<td data-label="Number of inspections completed this month">3</td>
					<td data-label="Identifier">A0123456789BCDEFGHIJKLMNOPQRSTUVWXYZ0123456789</td>
					<td data-label=""><button type="button">Edit</button></td>
				</tr>
				<tr data-controls>
					<td data-label="Access" data-card="wide">
						<form>
							<select class="w-full" aria-label="Access">
								<option>View and edit all devices</option>
							</select>
						</form>
					</td>
					<td data-label="Actions">
						<div class="table-actions">
							<button type="button" class="w-36">Edit schedule</button>
							<button type="button" class="w-36">Remove device</button>
						</div>
					</td>
				</tr>
			</tbody>
		</table>
	</div>
</div>
