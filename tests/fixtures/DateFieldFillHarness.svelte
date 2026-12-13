<!--
	A filter panel's grid as a host writes it: a select that fills its cell
	(`w-full`) beside two DateFields that fill theirs (`fill`), and a third
	that does not, for its own width.
-->
<script lang="ts">
	import DateField from '../../src/lib/primitives/DateField.svelte';

	let from = $state('2026-12-01');
	let to = $state('');
	let due = $state('2026-12-05');
</script>

<div
	data-grid
	style="padding: 16px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr)); gap: 12px; align-items: end"
>
	<div data-cell>
		<label for="person" class="form-label">Person</label>
		<select id="person" class="form-input w-full"><option>Anyone</option></select>
	</div>
	<div data-cell>
		<label for="from" class="form-label">From</label>
		<DateField id="from" bind:value={from} fill />
	</div>
	<div data-cell>
		<label for="to" class="form-label">To</label>
		<DateField id="to" bind:value={to} fill />
	</div>
	<div data-cell>
		<label for="due" class="form-label">Due</label>
		<DateField id="due" bind:value={due} />
	</div>
</div>
