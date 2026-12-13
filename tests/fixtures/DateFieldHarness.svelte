<!--
	A page's form holding DateField as a host writes it: labelled by the
	page's own label, its value bound, posted as `due`, beside a plain house
	input for the look; the value, the invalid flag and what onchange said
	read out. The test sets the value as a page does (`setDate`).
-->
<script lang="ts">
	import DateField from '../../src/lib/primitives/DateField.svelte';

	let {
		initial = '2026-12-05',
		min = undefined,
		max = undefined
	}: { initial?: string; min?: string; max?: string } = $props();

	// svelte-ignore state_referenced_locally -- the opening value is the prop's; the test sets it after through setDate
	let value = $state(initial);
	let invalid = $state(false);
	let changes = $state<string[]>([]);

	export function setDate(next: string) {
		value = next;
	}
</script>

<form data-form style="padding: 16px; display: grid; gap: 8px; justify-items: start">
	<label for="due" class="form-label">Due</label>
	<DateField id="due" name="due" bind:value bind:invalid {min} {max} onchange={(next) => (changes = [...changes, next])} />
	<input id="plain" type="text" class="form-input" aria-label="Plain" />
	<output data-value>{value}</output>
	<output data-invalid>{invalid}</output>
	<output data-changes>{changes.join(',')}</output>
</form>
