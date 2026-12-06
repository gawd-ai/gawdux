<!-- A list's filter bar with its rail slot empty, holding only hidden elements
     (a host's hidden save and delete forms beside a rail that drew nothing),
     or holding a drawn pill row. -->
<script lang="ts">
	import FilterBar from '../../src/lib/primitives/FilterBar.svelte';

	export let rail: 'none' | 'hidden' | 'shown' = 'none';
</script>

<div style="width: 1200px;">
	{#if rail === 'none'}
		<FilterBar>
			<div class="filter-field-flex-1"><label for="f">Title</label><input id="f" /></div>
		</FilterBar>
	{:else}
		<FilterBar hasRail={true}>
			<svelte:fragment slot="rail">
				{#if rail === 'shown'}
					<div data-pills style="height: 32px;">All · Mine</div>
				{/if}
				<form hidden></form>
				<form hidden></form>
			</svelte:fragment>
			<div class="filter-field-flex-1"><label for="f">Title</label><input id="f" /></div>
		</FilterBar>
	{/if}
</div>
