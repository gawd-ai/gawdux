export { sortByOrder, moduleToMenuItem, navToMenuItem, filterModulesByGroup, buildGroupItems, buildGroup, buildRootItems, buildRootGroups, buildModuleSubItems, createSidebarConfig, createSimpleConfig, menuItem, menuGroup } from './config-builder';
export { isBrowser, getStorageItem, setStorageItem, removeStorageItem } from './browser';
export { fieldError, hasFieldErrors, clearFieldError, firstFieldError, focusFirstFieldError } from './form-errors';
export { createEditMode, editSnapshot, sameEditValue } from './edit-mode.svelte';
export { applySessionFilters, initListState, listStateQuery, listStateValuesFrom } from './list-state';
export { createHistoryTab } from './history-tab.svelte';
export { createBreadcrumbBuilder } from './url-breadcrumb';
export { slideFadeIn, slideFadeOut } from './transitions';
export { createDisclosureController } from './disclosure';
export { planRoomYield, roomAtFullSize } from './room-yield';
export { createRoomYield } from './room-yield.svelte';
export { activateFocusScope } from './focus-scope';
export { buildUtcDaySeries, sampleSeriesTicks } from './day-series';
export { createSavedViewActions } from './saved-view-actions';
export { calendarDateOf, clockNoteForms, formatCalendarDate, isValidTimeZone, todayInZone, formatDate, formatRelativeDate, formatAbsoluteDateTime, formatAuditDateTime, formatAuditDateTimeText, formatInstant, instantOf, sameTimeZone, straddlesOffsetChange, zoneAbbreviation, zoneWords } from './temporal';
export { createActiveSubitemStylesheet, DEFAULT_PALETTE } from './active-subitem-stylesheet';
export { resolveActiveItemHref } from './resolve-active-nav';
export { activateRowLink, rowLinkIntent } from './row-link';
export { createCancellableScheduler, createSearchScheduler, DEFAULT_SCHEDULE_DELAY_MS, SEARCH_SCHEDULE_DELAY_MS } from './cancellable-scheduler';
// Feedback: message center (transient toasts + persistent conditions)
export { createDocumentVisibilitySource, createMessageCenter, createStorageHiddenConditionPersistence, MessageCenter, DEFAULT_MESSAGE_LIFETIMES_MS } from './message-center';
export { APP_MESSAGE_CENTER_CONTEXT, getAppMessageCenter } from './message-center-context';
// Discard-on-navigate guard (pairs with primitives/DiscardNavigationCommandSurface)
export { DiscardNavigationController, DISCARD_NAVIGATION_CONTEXT, navigationTargets, useGuardedGoto } from './discard-navigation.svelte';
// The colour theme: one place sets and keeps it (DarkModeToggle, UserMenuThemeRow)
export { COLOR_THEME_STORAGE_KEY, isDarkTheme, setColorTheme, toggleColorTheme, watchColorTheme } from './color-theme';
export { ACTION_LABEL_WORDS, drawsTabs, editModesWithoutDiscards, elevationReads, handDrawnCancels, hostChoiceChrome, paddedTabColumns, pageSurfacesOutsideFrame, PLAIN_LANGUAGE_PHRASES, plainLanguageFaults, readableDashes, handDrawnIconCounts, handRolledRailRows, handSetCardPadding, handSizedIcons, insetOverrides, itemActsInCards, miscasedActionLabels, questioningConfirmations, registersWithoutPhoneSort, shadowedFlowbiteImports, statusAmongControls, stockCaptions, surfaceShadows, tabActsOutsideTabHost, tabIconFaults, tabsAfterHistory, takesPhoneSort, untabbedBarActs, unlabelledRegisterCells, unwordedSequenceSorts, vanishingDarkEdges, withoutComments } from './surface-rules';
// Links to a tenant's pages: `/t/{slug}` on every hostname
export { TENANT_PATH_PREFIX, tenantPath } from './tenant-path';
