<!--
	A Montreal page holding a card on another clock: an outer ClockScope
	(America/Montreal) and an inner one (`innerZone`, or none with `inherit`,
	keeping the outer's), each with its note unless `outerNote` or
	`innerNote` is false.
	The inner scope takes `innerTimes` and `innerStraddles` as a host passes
	them. Each scope shows a time; the inner one also shows a time on the
	Montreal clock and, unless `pair` is false, the two 01:30s of 2026-11-01.
-->
<script lang="ts">
	import ClockScope from '../../src/lib/primitives/ClockScope.svelte';
	import ClockNote from '../../src/lib/primitives/ClockNote.svelte';
	import Instant from '../../src/lib/primitives/Instant.svelte';

	let {
		innerZone = 'Europe/Paris',
		inherit = false,
		innerTimes = undefined,
		innerStraddles = undefined,
		outerNote = true,
		innerNote = true,
		pair = true
	}: {
		innerZone?: string;
		inherit?: boolean;
		innerTimes?: string[];
		innerStraddles?: boolean;
		outerNote?: boolean;
		innerNote?: boolean;
		pair?: boolean;
	} = $props();

	const A = '2026-11-03T22:55:07Z';
</script>

<ClockScope zone="America/Montreal">
	{#if outerNote}<p data-outer-note><ClockNote /></p>{/if}
	<p data-outer><Instant at={A} /></p>
	<ClockScope zone={inherit ? undefined : innerZone} times={innerTimes} straddles={innerStraddles}>
		{#if innerNote}<p data-inner-note><ClockNote /></p>{/if}
		<p data-inner><Instant at={A} /></p>
		<p data-inner-montreal><Instant at={A} zone="America/Montreal" /></p>
		{#if pair}
			<p data-inner-pair>
				<Instant at="2026-11-01T05:30:00Z" shape="time" />
				<Instant at="2026-11-01T06:30:00Z" shape="time" />
			</p>
		{/if}
	</ClockScope>
</ClockScope>
