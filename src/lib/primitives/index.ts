// gawdux/primitives — visually-opinionated low-level UI components
// (design system layer; consumer apps own app shell + Tailwind config).

export { default as ApprovalsLedger } from './ApprovalsLedger.svelte';
export { default as ApprovalsLedgerSignatures } from './ApprovalsLedgerSignatures.svelte';
export { LEDGER_PART_SEPARATOR, ledgerRowParts, ledgerRowText } from './approvals-ledger';
export type {
	LedgerRow,
	LedgerRowPart,
	LedgerRowPartKind,
	LedgerRowState,
	LedgerSignature,
	LedgerView
} from './approvals-ledger';
export { default as Breadcrumbs } from './Breadcrumbs.svelte';
export { BREADCRUMB_COMPACT_QUERY, breadcrumbNeed, breadcrumbWords } from './breadcrumb-overflow';
export type { BreadcrumbNeed, BreadcrumbRoom } from './breadcrumb-overflow';
export { default as CardContainer } from './CardContainer.svelte';
// A surface names its clock once: its clock, its times, the one note that names it.
export { default as ClockScope } from './ClockScope.svelte';
export { default as ClockNote } from './ClockNote.svelte';
export { default as Instant } from './Instant.svelte';
export { getSurfaceClock } from './clock-scope.svelte';
export type { SurfaceClock } from './clock-scope.svelte';
export { clockFaults } from './clock-faults';
export { default as ClearableInput } from './ClearableInput.svelte';
export { default as ActiveFilterChip } from './ActiveFilterChip.svelte';
export { default as CollectionEmptyState } from './CollectionEmptyState.svelte';
export { default as CommandPalette } from './CommandPalette.svelte';
export type { CommandPaletteItem } from './CommandPalette.svelte';
/** @deprecated for new surfaces — use ConfirmationCommandSurface (ADR: confirmations are command surfaces). */
export { default as ConfirmModal } from './ConfirmModal.svelte';
export { default as CommandDrawer } from './CommandDrawer.svelte';
export { default as ConfirmationCommandSurface } from './ConfirmationCommandSurface.svelte';
export { default as CommandBarConfirmationPresentation } from './CommandBarConfirmationPresentation.svelte';
export type {
	ConfirmationCommandColor,
	ConfirmationCommandRequest,
	ConfirmationCommandPresentationProps,
	ConfirmationCommandSurfaceProps
} from './confirmation-command';
export { default as CurrencyCell } from './CurrencyCell.svelte';
export { default as DeferredLoadingIndicator } from './DeferredLoadingIndicator.svelte';
export { DEFERRED_LOADING_DELAY_MS } from './DeferredLoadingIndicator.svelte';
export { default as DiscardNavigationCommandSurface } from './DiscardNavigationCommandSurface.svelte';
export type { DiscardNavigationCommandSurfaceProps } from './discard-navigation-command';
export { default as DarkModeToggle } from './DarkModeToggle.svelte';
export { default as DateCell } from './DateCell.svelte';
export { default as DataTable } from './DataTable.svelte';
export { dataTableAlignClass, isRowClickTarget } from './data-table';
export type { DataTableColumn, DataTableSortDirection } from './data-table';
export { default as EditablePageScaffold } from './EditablePageScaffold.svelte';
export { default as EmptyStateRow } from './EmptyStateRow.svelte';
export { default as EmptyValue } from './EmptyValue.svelte';
export { isEmptyValueMark } from './empty-value';
export { default as FilterBar } from './FilterBar.svelte';
export { default as FilterPillRow } from './FilterPillRow.svelte';
export { filterPillClass } from './FilterPillRow.svelte';
export { default as SavedViewsRail } from './SavedViewsRail.svelte';
export type { SavedViewsRailProps } from './SavedViewsRail.svelte';
export { normalizeQuery, sameQuery, savedViewMatch, savedViewsRailShows } from './saved-views';
export type { SavedViewMatch, SavedViewSummary } from './saved-views';
export { default as FormField } from './FormField.svelte';
export { default as IconButton } from './IconButton.svelte';
export { default as IconLabel } from './IconLabel.svelte';
export type { IconLabelSize } from './IconLabel.svelte';
export { default as ListPageScaffold } from './ListPageScaffold.svelte';
export { default as ListPhoneSort } from './ListPhoneSort.svelte';
export { default as ListQueryBar } from './ListQueryBar.svelte';
export { default as ListPaginationCount } from './ListPaginationCount.svelte';
export { default as ListPaginationNav } from './ListPaginationNav.svelte';
export { buildPageWindow } from './page-window';
export type { PageWindowItem } from './page-window';
export type { CursorListPagination, ExactListPagination, ListPagination } from './list-pagination';
export { default as ListSurface } from './ListSurface.svelte';
export { default as MasterDetailShell } from './MasterDetailShell.svelte';
export { MASTER_DETAIL_COMPACT_QUERY, masterDetailCompact } from './master-detail';
export { default as MessageHost } from './MessageHost.svelte';
export { default as PageActionBar } from './PageActionBar.svelte';
export { default as PasswordWithRequirements } from './PasswordWithRequirements.svelte';
export type { PasswordRequirementRule } from './PasswordWithRequirements.svelte';
export { default as PageCommandBar } from './PageCommandBar.svelte';
export { default as PageCommandBarCenter } from './PageCommandBarCenter.svelte';
export { default as PageCommandBarConfirm } from './PageCommandBarConfirm.svelte';
export { default as PageCommandBarPair } from './PageCommandBarPair.svelte';
export { default as PageFrame } from './PageFrame.svelte';
export { default as PageCommandBarProgress } from './PageCommandBarProgress.svelte';
export { default as PageCommandBarRight } from './PageCommandBarRight.svelte';
export { default as PageFeedback } from './PageFeedback.svelte';
export { default as SurfaceFeedback } from './SurfaceFeedback.svelte';
export { default as SurfaceFeedbackOutlet } from './SurfaceFeedbackOutlet.svelte';
export { SURFACE_FEEDBACK_CONTEXT } from './surface-feedback-context';
export type {
	SurfaceFeedbackHost,
	SurfaceFeedbackState,
	SurfaceNoticeTone
} from './surface-feedback-context';
export type {
	PageFeedbackLayout,
	PageFeedbackLive,
	PageFeedbackProps,
	SurfaceFeedbackAction,
	PageFeedbackRole,
	PageFeedbackTone
} from './PageFeedback.svelte';
export { default as PageTabs } from './PageTabs.svelte';
export { default as PaneHeader } from './PaneHeader.svelte';
export { default as RailRowButton } from './RailRowButton.svelte';
export { default as ReadonlyField } from './ReadonlyField.svelte';
export { default as SearchInput } from './SearchInput.svelte';
export { default as ShellBar } from './ShellBar.svelte';
export {
	SHELL_BAR_CONTEXT,
	SHELL_BAR_QUERY,
	SHELL_BAR_SPACE_VAR,
	inShellBar
} from './shell-bar';
export { default as SectionLink } from './SectionLink.svelte';
export type { SearchInputSize } from './SearchInput.svelte';
export { default as ResizableSplitter } from './ResizableSplitter.svelte';
export { default as SortableHeadCell } from './SortableHeadCell.svelte';
export { default as HeadCell } from './HeadCell.svelte';
export { default as HeaderStatus } from './HeaderStatus.svelte';
export { default as StatTile } from './StatTile.svelte';
export { statTileToneClass } from './StatTile.svelte';
export type { StatTileTone } from './StatTile.svelte';
export { default as StatTileStrip } from './StatTileStrip.svelte';
export { default as StatusBadge } from './StatusBadge.svelte';
export type { StatusBadgeColor } from './StatusBadge.svelte';
export { default as TableContainer } from './TableContainer.svelte';
export { default as TabFillPanel } from './TabFillPanel.svelte';
export { default as TabTitle } from './TabTitle.svelte';
export { default as TimeField } from './TimeField.svelte';
export { parseTime, stepTime, timeMinutes, timeOfMinutes } from './time-field';
export type { TimeValue } from './time-field';
export { default as DateField } from './DateField.svelte';
export { dateInRange, parseDate } from './date-field';
export type { DateValue } from './date-field';
export { TAB_ICONS, VIEWER_TAB_ICONS, extendTabIcons, viewerTab } from './tab-icons';
export type { TabIconExtension, TabIconTable, TabMeaning, ViewerIconTab } from './tab-icons';

export {
	PAGE_COMMAND_BAR_CONTEXT,
	EMPTY_PAGE_COMMAND_BAR_SLOTS,
	PAGE_STATUS_CONTEXT,
	createPageStatusHost,
	PAGE_TAB_CONTEXT,
	createPageTabHost,
	showsOnTab
} from './page-chrome';
export { createPageCommandBarRegistry } from './page-command-bar-registry';
export { PageCommandBarZones } from './page-command-bar-zones.svelte';
export { scrollEdges, scrollFadeOf } from './scroll-edges';
export type { ScrollFade } from './scroll-edges';
export { fitLabels, labelsFit } from './fit-labels';
export type { FitLabels } from './fit-labels';
export { default as LongText } from './LongText.svelte';
export { longTextRuns } from './long-text';
export type { LongTextRun } from './long-text';
export type {
	AppBreadcrumbItem,
	AppBreadcrumbData,
	PageCommandBarZone,
	PageCommandBarSlots,
	PageCommandBarContext,
	PageStatusClaim,
	PageStatusHost,
	PageTabClaim,
	PageTabHost,
	PageTabScope
} from './page-chrome';
export type {
	LifecycleAction,
	EditModeProps,
	LifecycleKindRenderers
} from './PageActionBar.svelte';
export type { ListQueryBarProps } from './ListQueryBar.svelte';
export type {
	ActiveFilterDescriptor,
	ListSort,
	ListSortDirection,
	ListSortKey,
	ListSortOrder,
	ListSortWords
} from './list-query';
export { listSortKeyFaults, listSortOptions, listSortWords } from './list-query';
export type { FilterPill } from './FilterPillRow.svelte';
