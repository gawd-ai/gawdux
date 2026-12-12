<!--
	A page in the frame whose times share one clock: a ClockScope around a
	card of times (CardContainer) and a register (DataTable), the bar's acts
	in the center, and one ClockNote where `note` places it: the bar's left
	zone, the card's header, the register's head, or nowhere. `other` adds a
	time in its own zone, `barTime` a time in the bar's right zone, `times`
	and `straddles` go to the scope as a host passes them, `acts={false}`
	leaves the center empty, `acts="wide"` puts two wide acts with their
	icons there (a host's "Add device" and "Retire vehicle"), `words` gives
	the note its own words, and `cardTitle` and `tableTitle` the card's and
	the register's titles.
-->
<script lang="ts">
	import { setContext } from 'svelte';
	import { Button } from 'flowbite-svelte';
	import PageFrame from '../../src/lib/primitives/PageFrame.svelte';
	import PageCommandBar from '../../src/lib/primitives/PageCommandBar.svelte';
	import PageCommandBarCenter from '../../src/lib/primitives/PageCommandBarCenter.svelte';
	import PageCommandBarRight from '../../src/lib/primitives/PageCommandBarRight.svelte';
	import CardContainer from '../../src/lib/primitives/CardContainer.svelte';
	import DataTable from '../../src/lib/primitives/DataTable.svelte';
	import ClockScope from '../../src/lib/primitives/ClockScope.svelte';
	import ClockNote from '../../src/lib/primitives/ClockNote.svelte';
	import Instant from '../../src/lib/primitives/Instant.svelte';
	import { PAGE_COMMAND_BAR_CONTEXT } from '../../src/lib/primitives/page-chrome';
	import { PageCommandBarZones } from '../../src/lib/primitives/page-command-bar-zones.svelte';
	import type { DataTableColumn } from '../../src/lib/primitives/data-table';
	import type { InstantRange } from '../../src/lib/utils/temporal';

	let {
		zone = 'America/Montreal',
		note = 'bar',
		times = undefined,
		straddles = undefined,
		at = ['2026-11-03T22:55:07Z', '2026-11-04T14:05:00Z'],
		other = null,
		barTime = null,
		acts = true,
		words = undefined,
		cardTitle = 'Rollouts',
		tableTitle = 'Departures'
	}: {
		zone?: string;
		note?: 'bar' | 'card' | 'table' | 'none';
		times?: string[] | InstantRange;
		straddles?: boolean;
		at?: string[];
		other?: { at: string; zone: string } | null;
		barTime?: string | null;
		acts?: boolean | 'wide';
		words?: string;
		cardTitle?: string;
		tableTitle?: string;
	} = $props();

	const bar = new PageCommandBarZones();
	setContext(PAGE_COMMAND_BAR_CONTEXT, bar.context);

	const columns: DataTableColumn[] = [
		{ key: 'route', label: 'Route' },
		{ key: 'at', label: 'Departed' }
	];
	const rows = [
		{ route: '24 Sherbrooke', at: '2026-11-03T22:55:07Z' },
		{ route: '55 Saint-Laurent', at: '2026-11-04T14:05:00Z' }
	];
</script>

{#snippet icon()}
	<svg class="me-1 h-3 w-3 shrink-0" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="currentColor" /></svg>
{/snippet}

{#snippet tableNote()}
	<ClockNote label={words} />
{/snippet}

<div style="height: 600px; display: flex; flex-direction: column">
	<PageFrame {bar} aria-label="Page">
		<ClockScope {zone} {times} {straddles}>
			<div style="padding: 8px; display: grid; gap: 8px">
				<CardContainer title={cardTitle}>
					<svelte:fragment slot="header">
						{#if note === 'card'}<ClockNote label={words} />{/if}
					</svelte:fragment>
					<ul slot="content" data-times>
						{#each at as value (value)}
							<li><Instant at={value} /></li>
						{/each}
						{#if other}
							<li data-other><Instant at={other.at} zone={other.zone} /></li>
						{/if}
					</ul>
				</CardContainer>
				<DataTable
					title={tableTitle}
					{columns}
					{rows}
					header={note === 'table' ? tableNote : undefined}
				>
					{#snippet cell(row, column)}
						{#if column.key === 'at'}<Instant at={row.at} shape="time" />{:else}{row.route}{/if}
					{/snippet}
				</DataTable>
			</div>
			{#if note === 'bar'}
				<PageCommandBar><ClockNote label={words} /></PageCommandBar>
			{/if}
			{#if acts === 'wide'}
				<PageCommandBarCenter>
					<Button color="alternative" size="sm">{@render icon()}Add device</Button>
					<Button color="red" outline size="sm">{@render icon()}Retire vehicle</Button>
				</PageCommandBarCenter>
			{:else if acts}
				<PageCommandBarCenter>
					<Button color="alternative" size="sm">Pause</Button>
					<Button color="red" outline size="sm">Abort</Button>
				</PageCommandBarCenter>
			{/if}
			{#if barTime}
				<PageCommandBarRight>
					<span data-bar-time>Updated <Instant at={barTime} shape="time" /></span>
				</PageCommandBarRight>
			{/if}
		</ClockScope>
	</PageFrame>
</div>
