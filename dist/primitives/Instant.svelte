<!--
	Instant: one time, read against the surface's clock (ClockScope).

	- On the surface's clock it reads bare ("17:55", "2026-11-03 17:55"):
	  the surface names its clock once (ClockNote).
	- In another zone (`zone`, one that is not the surface's clock), or while
	  the surface's times straddle a change of offset, it carries its zone's
	  abbreviation ("2026-11-03 23:55 GMT+1", "01:30 EST").
	- Outside any scope it reads in `zone` (the runtime's when none is
	  given) and always carries its abbreviation.
	- Its title is always its full stamp with its zone
	  ("2026-11-03 17:55:07 EST", formatAuditDateTimeText), so a hover gives
	  the zone of a bare time; `datetime` gives the moment to a machine.

	`shape` is `time`, `datetime` (the default), `stamp` or `relative`
	("3h ago", which names no zone; `now` is its clock). A calendar date
	(yyyy-mm-dd) reads as its day and names no zone. A missing time is the
	empty value (EmptyValue, `empty` its mark). It never breaks inside itself.
-->
<script lang="ts">
	import { getContext } from 'svelte';
	import EmptyValue from './EmptyValue.svelte';
	import {
		calendarDateOf,
		formatAuditDateTimeText,
		formatInstant,
		instantOf,
		sameTimeZone,
		type InstantInput,
		type InstantShape
	} from '../utils/temporal';
	import { CLOCK_SCOPE_CONTEXT, type ClockScopeState } from './clock-scope.svelte';

	let {
		at,
		shape = 'datetime',
		zone = undefined,
		now = undefined,
		empty = '-',
		className = ''
	}: {
		/** The moment: an ISO-8601 string, a Date or epoch milliseconds. */
		at: InstantInput | null | undefined;
		/** How it reads: `time`, `datetime`, `stamp` or `relative`. */
		shape?: InstantShape;
		/** The zone it reads in when it is not the surface's clock. */
		zone?: string;
		/** The clock a `relative` time is read against, in epoch milliseconds. */
		now?: number;
		/** The empty value's mark, for a missing time. */
		empty?: string;
		className?: string;
	} = $props();

	const scope = getContext<ClockScopeState | undefined>(CLOCK_SCOPE_CONTEXT);
	const surface = $derived(scope && scope.zone ? scope : null);

	function runtimeZone(): string {
		try {
			return new Intl.DateTimeFormat().resolvedOptions().timeZone;
		} catch {
			return 'UTC';
		}
	}

	const readsIn = $derived(zone || surface?.zone || runtimeZone());
	const day = $derived(typeof at === 'string' ? calendarDateOf(at) : null);
	const moment = $derived(day ? null : instantOf(at));
	const kind = $derived.by((): 'day' | 'empty' | 'relative' | 'bare' | 'zoned' => {
		if (day) return 'day';
		if (!moment) return 'empty';
		if (shape === 'relative') return 'relative';
		return surface && sameTimeZone(readsIn, surface.zone) && !surface.straddles ? 'bare' : 'zoned';
	});
	const text = $derived(
		day ??
			formatInstant(moment, {
				timeZone: readsIn,
				shape,
				zoned: kind === 'zoned',
				...(now !== undefined ? { now } : {})
			})
	);
	const title = $derived(day ?? (moment ? formatAuditDateTimeText(moment, { timeZone: readsIn }) : ''));

	// A bare time tells its scope it is drawn, so the scope knows its clock
	// must be named (ClockNote) and what it shows bare.
	$effect(() => {
		if (kind === 'bare' && surface && moment) return surface.holdBare(moment);
	});
</script>

{#if kind === 'empty'}
	<EmptyValue mark={empty} {className} />
{:else}
	<time
		class="gawdux-instant {className}"
		datetime={day ?? moment?.toISOString()}
		{title}
		data-instant={kind}
		data-clock={kind === 'bare' && surface ? surface.names.join(' ') : undefined}
		data-clock-zone={kind === 'bare' && surface ? surface.zone : undefined}>{text}</time
	>
{/if}
