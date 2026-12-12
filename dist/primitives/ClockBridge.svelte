<!--
	ClockBridge (internal): what a page puts in the command bar is drawn by
	the page frame, outside the page, where the page's own context does not
	reach; a component there reads the frame's. A bar zone that stands in a
	ClockScope wraps what it registers in this, so a ClockNote or an Instant
	in the bar reads the page's clock. It draws nothing of its own.
-->
<script lang="ts">
	import { setContext } from 'svelte';
	import type { Snippet } from 'svelte';
	import { CLOCK_SCOPE_CONTEXT, type ClockScopeState } from './clock-scope.svelte';

	let { clock, children }: { clock: ClockScopeState; children?: Snippet } = $props();

	// svelte-ignore state_referenced_locally -- a zone's clock is its scope's for its whole life
	setContext(CLOCK_SCOPE_CONTEXT, clock);
</script>

{@render children?.()}
