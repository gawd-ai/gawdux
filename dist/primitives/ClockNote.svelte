<!--
	ClockNote: the one place a surface names its clock. It reads its scope
	(ClockScope) and says "Times in Eastern Time (Montreal)" (zoneWords), in
	the quiet type of a meta line (`.gawdux-clock-note`): one line, cut with
	an ellipsis when its place cannot hold it, the whole in its title.

	A host places one per surface, where the reader meets its times:
	- the command bar's left zone (PageCommandBar), where it shares the
	  acts' line on a phone as the bar's count does, so the bar is no
	  taller with it; the bar's zones carry the page's clock to it;
	- a card's header (CardContainer's `header` slot) or a section's;
	- a table's head (DataTable's `header`, ListSurface's `header` slot).

	`label` gives it the host's own words. Outside any scope it draws
	nothing: it has no clock to name.
-->
<script lang="ts">
	import { getContext } from 'svelte';
	import { zoneWords } from '../utils/temporal';
	import { CLOCK_SCOPE_CONTEXT, type ClockScopeState } from './clock-scope.svelte';

	let {
		label = undefined,
		className = ''
	}: {
		/** The note's words; "Times in" and the zone in words when absent. */
		label?: string;
		className?: string;
	} = $props();

	const scope = getContext<ClockScopeState | undefined>(CLOCK_SCOPE_CONTEXT);
	const surface = $derived(scope && scope.zone ? scope : null);
	const words = $derived(surface ? label || `Times in ${zoneWords(surface.zone)}` : '');

	$effect(() => {
		if (surface) return surface.holdNote();
	});
</script>

{#if surface}
	<span class="gawdux-clock-note {className}" data-clock-note={surface.id} title={words}>{words}</span>
{/if}
