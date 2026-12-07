<!--
	A running job's page in the frame: the bar's count (PageCommandBarProgress
	in the left zone, "3 of 5 devices done") beside its two acts in the
	center, as a host wires it. `count={false}` draws the acts alone, the
	bar's height without the count; `words` gives the count longer words.
-->
<script lang="ts">
	import { setContext } from 'svelte';
	import { Button } from 'flowbite-svelte';
	import PageFrame from '../../src/lib/primitives/PageFrame.svelte';
	import PageCommandBar from '../../src/lib/primitives/PageCommandBar.svelte';
	import PageCommandBarCenter from '../../src/lib/primitives/PageCommandBarCenter.svelte';
	import PageCommandBarProgress from '../../src/lib/primitives/PageCommandBarProgress.svelte';
	import { PAGE_COMMAND_BAR_CONTEXT } from '../../src/lib/primitives/page-chrome';
	import { PageCommandBarZones } from '../../src/lib/primitives/page-command-bar-zones.svelte';

	let { count = true, words = '3 of 5 devices done' }: { count?: boolean; words?: string } = $props();

	const bar = new PageCommandBarZones();
	setContext(PAGE_COMMAND_BAR_CONTEXT, bar.context);
</script>

<div style="height: 600px; display: flex; flex-direction: column">
	<PageFrame {bar} aria-label="Page">
		<div data-testid="page">page content</div>
		{#if count}
			<PageCommandBar>
				<PageCommandBarProgress label={words} value={3} total={5} name="Rollout progress" />
			</PageCommandBar>
		{/if}
		<PageCommandBarCenter>
			<Button color="alternative" size="sm">Pause</Button>
			<Button color="red" outline size="sm">Abort</Button>
		</PageCommandBarCenter>
	</PageFrame>
</div>
