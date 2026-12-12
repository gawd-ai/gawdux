<!--
	ClockNote: the one place a surface names its clock. It reads its scope
	(ClockScope) and says "Times in Eastern Time (Montreal)" (zoneWords), in
	the quiet type of a meta line (`.gawdux-clock-note`), on one line.

	Where its place cannot hold those words it shows the longest of its forms
	that fits whole (clockNoteForms): "Eastern Time (Montreal)", "Eastern
	Time", then "ET"; only when even the shortest does not fit is it cut with
	an ellipsis. A phone cannot open a tooltip, so a note never reads "Times
	in Eas…" where "Eastern Time" fits. The whole words stay its text, its
	title and what a screen reader reads; a shorter form is drawn over them
	(`data-clock-shown`). The server draws the whole words; in the page the
	form follows the room (fitClockNote): read again on a resize and when a
	web font arrives, from a box no form changes, so it never swings between
	two forms.

	A host places one per surface, where the reader meets its times:
	- the command bar's left zone (PageCommandBar), where it shares the
	  acts' line on a phone as the bar's count does, so the bar is no
	  taller with it; the bar's zones carry the page's clock to it;
	- a card's header (CardContainer's `header` slot) or a section's, where
	  the title keeps its words and the note gives way first;
	- a table's head (DataTable's `header`, ListSurface's `header` slot).

	`label` gives it the host's own words, its first form. Outside any scope
	it draws nothing: it has no clock to name.
-->
<script lang="ts">
	import { getContext } from 'svelte';
	import { clockNoteForms } from '../utils/temporal';
	import { CLOCK_SCOPE_CONTEXT, type ClockScopeState } from './clock-scope.svelte';
	import { fitClockNote } from './clock-note-fit';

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
	const forms = $derived(surface ? clockNoteForms(surface.zone, { label }) : []);
	const words = $derived(forms[0] ?? '');
	/** The form shown, an index into `forms`: 0, the whole words, until the room is read. */
	let form = $state(0);
	const shown = $derived(form > 0 ? forms[form] : undefined);
	let note = $state<HTMLElement | undefined>();

	$effect(() => {
		if (surface) return surface.holdNote();
	});

	$effect(() => {
		const element = note;
		const all = forms;
		form = 0;
		if (!element || all.length < 2) return;
		const fitted = fitClockNote(element, all, (index) => (form = index));
		return () => fitted.destroy();
	});
</script>

{#if surface}
	<span
		bind:this={note}
		class="gawdux-clock-note {className}"
		data-clock-note={surface.id}
		data-clock-shown={shown}
		title={words}><span class="gawdux-clock-note-words">{words}</span></span
	>
{/if}
