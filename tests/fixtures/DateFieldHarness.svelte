<!--
	A page's form holding DateField as a host writes it: labelled by the
	page's own label, its value bound, posted as `due`, beside a plain house
	input for the look; the value, the invalid flag and what onchange said
	read out. The test sets the value as a page does (`setDate`) and clears
	the field as a page's Reset does (`resetDate`).
-->
<script lang="ts">
	import DateField from '../../src/lib/primitives/DateField.svelte';

	let {
		initial = '2026-12-05',
		min = undefined,
		max = undefined,
		required = false,
		disabled = false
	}: { initial?: string; min?: string; max?: string; required?: boolean; disabled?: boolean } = $props();

	// svelte-ignore state_referenced_locally -- the opening value is the prop's; the test sets it after through setDate
	let value = $state(initial);
	let invalid = $state(false);
	let changes = $state<string[]>([]);

	let field: DateField;

	export function setDate(next: string) {
		value = next;
	}

	/** Clears the field (or sets `next`) whatever it shows, as a page's Reset does. */
	export function resetDate(next = '') {
		field.reset(next);
	}
</script>

<form data-form style="padding: 16px; display: grid; gap: 8px; justify-items: start">
	<label for="due" class="form-label">Due</label>
	<DateField bind:this={field} id="due" name="due" bind:value bind:invalid {min} {max} {required} {disabled} onchange={(next) => (changes = [...changes, next])} />
	<input id="plain" type="text" class="form-input" aria-label="Plain" />
</form>
<!-- Outside the form, which would reset them with it. -->
<output data-value>{value}</output>
<output data-invalid>{invalid}</output>
<output data-changes>{changes.join(',')}</output>
<output data-change-count>{changes.length}</output>
