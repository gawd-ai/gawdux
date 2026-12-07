<!--
	A page's form holding TimeField as a host writes it: labelled by the
	page's own label, its value bound, posted as `opens`, beside a plain
	house input for the look; the value and the invalid flag read out. The
	test sets the value as a page does (`setTime`).
-->
<script lang="ts">
	import TimeField from '../../src/lib/primitives/TimeField.svelte';

	let { initial = '06:00', minuteStep = 1 }: { initial?: string; minuteStep?: number } = $props();

	// svelte-ignore state_referenced_locally -- the opening value is the prop's; the test sets it after through setTime
	let value = $state(initial);
	let invalid = $state(false);
	let changes = $state<string[]>([]);

	export function setTime(next: string) {
		value = next;
	}
</script>

<form data-form style="padding: 16px; display: grid; gap: 8px; justify-items: start">
	<label for="opens" class="form-label">Opens</label>
	<TimeField id="opens" name="opens" bind:value bind:invalid {minuteStep} onchange={(next) => (changes = [...changes, next])} />
	<input id="plain" type="text" class="form-input" aria-label="Plain" />
	<output data-value>{value}</output>
	<output data-invalid>{invalid}</output>
	<output data-changes>{changes.join(',')}</output>
</form>
