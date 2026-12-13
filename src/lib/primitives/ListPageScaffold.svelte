<script lang="ts">
	import ListSurface from './ListSurface.svelte';
	import type { ListPagination } from './list-pagination';
	import type { ListSort } from './list-query';
	import type { SurfaceFeedbackAction } from './PageFeedback.svelte';
	import type { SurfaceNoticeTone } from './surface-feedback-context';

	export let showFooter = true;
	/** Declarative pagination — when provided, the scaffold renders the
	    pill into the bar's RIGHT zone. Pages no longer wire up `slot="footer"`
	    individually. Pass `null` (or omit) to hide pagination entirely. */
	export let pagination: ListPagination | null = null;
	export let className = '';
	/** Feedback props mirror EditablePageScaffold; see ListSurface. */
	export let actionError: string | null | undefined = null;
	export let feedbackTone: 'error' | 'success' | 'info' = 'error';
	export let loadError: string | null | undefined = null;
	export let loadErrorAction: SurfaceFeedbackAction | null = null;
	export let dismissableFeedback = true;
	export let notice: string | null | undefined = null;
	export let noticeTone: SurfaceNoticeTone = 'warning';
	/** The notice drawn compact; see ListSurface. */
	export let noticeCompact = false;
	/** The register's sort, which its column heads set above the compact
	    width: the list's toolbar draws it as the house phone sort at or
	    below it, "Sort by" under the filters (FilterBar's `sort`). */
	export let sort: ListSort | undefined = undefined;
</script>

<ListSurface
	mode="page"
	{showFooter}
	{pagination}
	{className}
	{actionError}
	{feedbackTone}
	{loadError}
	{loadErrorAction}
	{dismissableFeedback}
	{notice}
	{noticeTone}
	{noticeCompact}
	{sort}
	on:dismiss
	hasActions={!!$$slots.actions}
	hasFooter={!!$$slots.footer}
	hasRail={!!$$slots.rail}
>
	<svelte:fragment slot="actions">
		<slot name="actions" />
	</svelte:fragment>
	<svelte:fragment slot="rail">
		<slot name="rail" />
	</svelte:fragment>
	<svelte:fragment slot="filters">
		<slot name="filters" />
	</svelte:fragment>
	<slot />
	<svelte:fragment slot="footer">
		<slot name="footer" />
	</svelte:fragment>
</ListSurface>
