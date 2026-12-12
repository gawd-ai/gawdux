<!--
	ClockScope: a surface's clock. A page, a tab, a card or a report sets
	the zone its times read in, once, and everything it holds reads it: each
	Instant reads bare on it, and one ClockNote names it where the reader
	meets the times (the command bar's left zone, a card's or a section's
	header, a table's head). It draws nothing of its own.

	- `zone`: the IANA zone. An inner scope overrides the outer one (a card
	  about a site in another zone); an inner scope with no zone keeps the
	  outer's clock, and its outer note names it.
	- `times`: the instants the surface shows, or the range it shows
	  (`{ from, to }`, a report's window). When they straddle a change of the
	  zone's offset (straddlesOffsetChange), every time on the surface
	  carries its abbreviation: 01:30 EDT and 01:30 EST are an hour apart.
	- `straddles`: says so outright, and wins over `times`. With neither, an
	  inner scope on the outer's clock straddles as the outer does, and any
	  other does not.

	In development the scope says in the console, once, when it draws bare
	times that no note names or that straddle a change (clockFaults finds
	the same in a rendered page).
-->
<script lang="ts">
	import { getContext, setContext } from 'svelte';
	import type { Snippet } from 'svelte';
	import { sameTimeZone, straddlesOffsetChange, type InstantInput, type InstantRange } from '../utils/temporal';
	import { CLOCK_SCOPE_CONTEXT, ClockScopeState } from './clock-scope.svelte';

	let {
		zone = undefined,
		times = undefined,
		straddles = undefined,
		children
	}: {
		/** The surface's IANA zone; the enclosing scope's when absent. */
		zone?: string;
		/** The instants the surface shows, or the range it shows, for the straddle. */
		times?: Iterable<InstantInput | null | undefined> | InstantRange;
		/** Whether the surface's times straddle a change of offset, outright. */
		straddles?: boolean;
		children?: Snippet;
	} = $props();

	const id = $props.id();
	const outer = getContext<ClockScopeState | undefined>(CLOCK_SCOPE_CONTEXT) ?? null;

	const ownZone = $derived(zone || outer?.zone || '');
	const ownStraddles = $derived.by(() => {
		if (straddles !== undefined) return straddles;
		if (times !== undefined) return straddlesOffsetChange(ownZone, times);
		return !!outer && sameTimeZone(outer.zone, ownZone) && outer.straddles;
	});

	const clock = new ClockScopeState(
		id,
		outer,
		() => ownZone,
		() => ownStraddles
	);
	setContext(CLOCK_SCOPE_CONTEXT, clock);

	$effect(() => clock.check());
</script>

{@render children?.()}
