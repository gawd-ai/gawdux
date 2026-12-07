<script lang="ts">
	import { isEmptyValueMark } from './empty-value';

	export let label: string;
	export let value: unknown = '';
	/** What a missing value reads: a lone mark (a dash) is drawn as the
	    house's empty value (EmptyValue), muted at the text's middle; words
	    read as words. */
	export let emptyText: string = '-';
	export let className = '';
	$: empty = value === null || value === undefined || !String(value).length;
	$: display = empty ? emptyText : value;
</script>

<div class={className}>
	<div class="readonly-label">{label}</div>
	<div class="readonly-value">
		{#if empty && isEmptyValueMark(emptyText)}<span class="gawdux-empty-value" data-empty-value
				>{emptyText}</span
			>{:else}{display}{/if}
	</div>
</div>
