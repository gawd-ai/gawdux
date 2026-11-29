<!-- The side rail with labels of more than one word: root items, and a group
     with its own items, as wide as a host draws it and as tall as the screen. -->
<script lang="ts">
	import ShellSidebar from '../../../src/lib/shell/ShellSidebar.svelte';
	import { WORDY_RAIL } from './shell-fixtures';
</script>

{#snippet brand({ collapsed }: { collapsed: boolean; drawer: boolean })}
	<span data-testid="brand" data-collapsed={collapsed}>Example</span>
{/snippet}

<div style="display: flex; height: 100vh;">
	<ShellSidebar config={WORDY_RAIL} activeUrl="/app/shared-rooms" initialOpen={true} homeHref="/app" homeLabel="Example home" {brand} />
	<div style="flex: 1 1 0%;"></div>
</div>
