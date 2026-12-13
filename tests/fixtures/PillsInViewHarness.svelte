<!--
	Two rows of quick filters too wide for a phone, as a host writes them:
	one alone, one in a query bar beside its filter button (a register with
	no text search). Both open on a pill past the ones that fit (`initial`);
	the buttons under them press another pill as an address would. `many`
	doubles the pills to ten.
-->
<script lang="ts">
	import FilterPillRow from '../../src/lib/primitives/FilterPillRow.svelte';
	import ListQueryBar from '../../src/lib/primitives/ListQueryBar.svelte';

	let {
		initial = 'e',
		removable = false,
		many = false
	}: { initial?: string; removable?: boolean; many?: boolean } = $props();

	const few = [
		{ id: 'a', label: 'All activity', count: 120 },
		{ id: 'b', label: 'Created this week', count: 40 },
		{ id: 'c', label: 'Changed by others', count: 52 },
		{ id: 'd', label: 'Shared with a reviewer', count: 9 },
		{ id: 'e', label: 'Removed this month', count: 3 }
	];
	// Ten pills: a row wider than a tablet's line or a narrow desk's pane.
	const pills = $derived(
		many ? [...few, ...few.map((pill) => ({ ...pill, id: `${pill.id}2`, label: `${pill.label}, archived` }))] : few
	);
	// svelte-ignore state_referenced_locally -- the opening pill is the prop's; the buttons press others after
	let selected = $state<string | null>(initial);
	const onRemove = $derived(removable ? () => (selected = null) : undefined);
</script>

<div style="padding: 16px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px">
	<div data-alone>
		<FilterPillRow {pills} {selected} onSelect={(id) => (selected = id)} {onRemove} />
	</div>
	<div data-bar>
		<ListQueryBar search={false}>
			{#snippet quickFilters()}
				<FilterPillRow {pills} {selected} onSelect={(id) => (selected = id)} {onRemove} />
			{/snippet}
			{#snippet advancedFilters()}<div>fields</div>{/snippet}
		</ListQueryBar>
	</div>
	{#each pills as pill (pill.id)}
		<button type="button" data-press={pill.id} onclick={() => (selected = pill.id)}>{pill.id}</button>
	{/each}
	<div style="height: 2000px"></div>
</div>
