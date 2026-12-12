export {
	sortByOrder,
	moduleToMenuItem,
	navToMenuItem,
	filterModulesByGroup,
	buildGroupItems,
	buildGroup,
	buildRootItems,
	buildRootGroups,
	buildModuleSubItems,
	createSidebarConfig,
	createSimpleConfig,
	menuItem,
	menuGroup
} from './config-builder';

export type { ConfigBuilderOptions, GroupDefinition } from './config-builder';

export { isBrowser, getStorageItem, setStorageItem, removeStorageItem } from './browser';

export {
	fieldError,
	hasFieldErrors,
	clearFieldError,
	firstFieldError,
	focusFirstFieldError
} from './form-errors';
export type { FieldErrors } from './form-errors';

export { createEditMode, editSnapshot, sameEditValue } from './edit-mode.svelte';
export type { EditModeOptions, EditModeSnapshot, EditModeApi } from './edit-mode.svelte';

export {
	applySessionFilters,
	initListState,
	listStateQuery,
	listStateValuesFrom
} from './list-state';
export type {
	ListStateField,
	ListStateConfig,
	ListState,
	ListStateQuery,
	ListStateUserId
} from './list-state';

export { createHistoryTab } from './history-tab.svelte';
export type {
	HistoryFetcher,
	HistoryTabSnapshot,
	HistoryTabApi,
	HistoryTabOptions
} from './history-tab.svelte';

export { createBreadcrumbBuilder } from './url-breadcrumb';
export type {
	BreadcrumbCrumb,
	BreadcrumbBuilder,
	BreadcrumbBuilderOptions
} from './url-breadcrumb';

export { slideFadeIn, slideFadeOut } from './transitions';
export { createDisclosureController } from './disclosure';
export { planRoomYield, roomAtFullSize } from './room-yield';
export type { RoomYieldMeasure, YieldingControl } from './room-yield';
export { createRoomYield } from './room-yield.svelte';
export type { RoomYieldController, RoomYieldPorts, RoomYieldSibling } from './room-yield.svelte';
export type { DisclosurePorts, DisclosureController } from './disclosure';
export { activateFocusScope } from './focus-scope';
export type { FocusScopePorts } from './focus-scope';

export { buildUtcDaySeries, sampleSeriesTicks } from './day-series';
export type { UtcDaySeriesRow, UtcDaySeriesOptions } from './day-series';
export { createSavedViewActions } from './saved-view-actions';
export type { SavedViewActionRecord, SavedViewActionPorts } from './saved-view-actions';
export {
	calendarDateOf,
	clockNoteForms,
	formatCalendarDate,
	isValidTimeZone,
	todayInZone,
	formatDate,
	formatRelativeDate,
	formatAbsoluteDateTime,
	formatAuditDateTime,
	formatAuditDateTimeText,
	formatInstant,
	instantOf,
	sameTimeZone,
	straddlesOffsetChange,
	zoneAbbreviation,
	zoneWords
} from './temporal';
export type {
	AuditDateTimeParts,
	InstantFormatOptions,
	InstantInput,
	InstantRange,
	InstantShape
} from './temporal';

export { createActiveSubitemStylesheet, DEFAULT_PALETTE } from './active-subitem-stylesheet';
export type {
	ActiveSubitemPalette,
	ActiveSubitemStylesheetOptions,
	ActiveSubitemStylesheetController
} from './active-subitem-stylesheet';

export { resolveActiveItemHref } from './resolve-active-nav';

export { activateRowLink, rowLinkIntent } from './row-link';
export type { RowLinkIntent, RowLinkNavigation } from './row-link';

export {
	createCancellableScheduler,
	createSearchScheduler,
	DEFAULT_SCHEDULE_DELAY_MS,
	SEARCH_SCHEDULE_DELAY_MS
} from './cancellable-scheduler';
export type { CancellableScheduler } from './cancellable-scheduler';

// Feedback: message center (transient toasts + persistent conditions)
export {
	createDocumentVisibilitySource,
	createMessageCenter,
	createStorageHiddenConditionPersistence,
	MessageCenter,
	DEFAULT_MESSAGE_LIFETIMES_MS
} from './message-center';
export type {
	DocumentVisibilityLike,
	KeyValueStorageLike,
	MessageAction,
	MessageActionInput,
	MessageCenterClock,
	MessageCenterHiddenConditionPersistence,
	MessageCenterItem,
	MessageCenterOptions,
	MessageCenterSnapshot,
	MessageCenterVisibilitySource,
	MessageInput,
	MessageKind,
	MessageRevision,
	MessageTone,
	PersistentConditionInput,
	PublishOutcome,
	PublishResult,
	TransientMessageInput
} from './message-center';
export { APP_MESSAGE_CENTER_CONTEXT, getAppMessageCenter } from './message-center-context';

// Discard-on-navigate guard (pairs with primitives/DiscardNavigationCommandSurface)
export {
	DiscardNavigationController,
	DISCARD_NAVIGATION_CONTEXT,
	navigationTargets,
	useGuardedGoto
} from './discard-navigation.svelte';
export type {
	DiscardGuardRegistration,
	DiscardNavigationRequest,
	DiscardNavigationRuntime,
	GuardedGoto,
	RequestDiscardNavigation
} from './discard-navigation.svelte';

// The colour theme: one place sets and keeps it (DarkModeToggle, UserMenuThemeRow)
export {
	COLOR_THEME_STORAGE_KEY,
	isDarkTheme,
	setColorTheme,
	toggleColorTheme,
	watchColorTheme
} from './color-theme';

export {
	ACTION_LABEL_WORDS,
	drawsTabs,
	editModesWithoutDiscards,
	elevationReads,
	handDrawnCancels,
	hostChoiceChrome,
	paddedTabColumns,
	pageSurfacesOutsideFrame,
	PLAIN_LANGUAGE_PHRASES,
	plainLanguageFaults,
	readableDashes,
	handDrawnIconCounts,
	handRolledRailRows,
	handSetCardPadding,
	handSizedIcons,
	insetOverrides,
	itemActsInCards,
	miscasedActionLabels,
	questioningConfirmations,
	registersWithoutPhoneSort,
	shadowedFlowbiteImports,
	statusAmongControls,
	stockCaptions,
	surfaceShadows,
	tabActsOutsideTabHost,
	tabIconFaults,
	tabsAfterHistory,
	takesPhoneSort,
	untabbedBarActs,
	unlabelledRegisterCells,
	unwordedSequenceSorts,
	vanishingDarkEdges,
	withoutComments
} from './surface-rules';
export type { PlainLanguagePhrase } from './surface-rules';

// Links to a tenant's pages: `/t/{slug}` on every hostname
export { TENANT_PATH_PREFIX, tenantPath } from './tenant-path';
