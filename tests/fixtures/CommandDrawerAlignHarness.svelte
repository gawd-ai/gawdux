<!--
	Decisions out of the bar in the frame, as hosts open them:
	- `kind="form"`: a CommandDrawer holding a field, as a host writes one
	  (its title, a label, a select as wide as the form, a line under it),
	  with nothing of its own on its alignment;
	- `kind="confirm"`: PageCommandBarConfirm asking its question, its title,
	  its message, a code to hand over and an error.
-->
<script lang="ts">
	import { setContext } from 'svelte';
	import PageFrame from '../../src/lib/primitives/PageFrame.svelte';
	import CommandDrawer from '../../src/lib/primitives/CommandDrawer.svelte';
	import PageCommandBarConfirm from '../../src/lib/primitives/PageCommandBarConfirm.svelte';
	import { PAGE_COMMAND_BAR_CONTEXT } from '../../src/lib/primitives/page-chrome';
	import { PageCommandBarZones } from '../../src/lib/primitives/page-command-bar-zones.svelte';

	let { kind = 'form' }: { kind?: 'form' | 'confirm' } = $props();

	const bar = new PageCommandBarZones();
	setContext(PAGE_COMMAND_BAR_CONTEXT, bar.context);
</script>

<div style="height: 600px; display: flex; flex-direction: column">
	<PageFrame {bar} aria-label="Page">
		<div style="flex: 1 1 auto">page content</div>
		{#if kind === 'form'}
			<CommandDrawer open={true} labelledBy="add-title">
				<h3 id="add-title" class="page-command-drawer-title" data-title>Add a device to Bus 01</h3>
				<div class="mx-auto mt-3 max-w-4xl" data-form>
					<label for="device" class="form-label block" data-label>Device</label>
					<select id="device" class="form-input w-full" data-select>
						<option>Choose an unplaced device</option>
					</select>
					<p class="mt-1 text-xs" data-caption>Upgrades over LTE allowed</p>
				</div>
			</CommandDrawer>
		{:else}
			<PageCommandBarConfirm
				title="Retire “Bus 01”?"
				message="Its devices are unplaced."
				error="The vehicle could not be retired."
				code="483 921"
				confirmLabel="Retire"
				confirmColor="red"
				onconfirm={() => {}}
				oncancel={() => {}}
			/>
		{/if}
	</PageFrame>
</div>
