import { describe, expect, it } from 'vitest';
import pkg from '../package.json';
import * as root from '../src/lib/index';
import * as components from '../src/lib/components/index';
import * as alertOps from '../src/lib/alert-ops/index';
import * as primitives from '../src/lib/primitives/index';
import * as utils from '../src/lib/utils/index';
import * as shell from '../src/lib/shell/index';

describe('UserMenu export surface (unreleased)', () => {
	it('exports the account menu from components and the root, beside the sidebar', () => {
		expect(components.UserMenu).toBeDefined();
		expect(root.UserMenu).toBe(components.UserMenu);
		for (const name of ['AppSidebar', 'SidebarFlyout', 'SidebarDropdownGroup'] as const) {
			expect(components[name], `components must keep exporting ${name}`).toBeDefined();
		}
	});
});

describe('gawdux 0.44.0 export surface', () => {
	it('exports the phone shell kit from gawdux/shell', () => {
		for (const name of [
			'AppShell',
			'ShellHeader',
			'ShellSidebar',
			'ShellNavigationDrawer',
			'ShellMainColumn',
			'ShellRightColumn',
			'ShellBarEnd',
			'AccountCard',
			'PlaceDoor',
			'resolveRailPlace',
			'resolveActiveSidebarItemHref',
			'sidebarActiveUrl',
			'displayNameFor',
			'initialsForDisplayName',
			'rightColumnHolds',
			'createAppTrail',
			'getAppBreadcrumb',
			'segmentLabel',
			'APP_PAGE_HEADING_CONTEXT',
			'createAppPageHeading',
			'createCompactViewport',
			'createCompactFold'
		] as const) {
			expect(shell[name], `shell must export ${name}`).toBeDefined();
		}
	});

	it('declares the shell and the test support in the package, the harness packages optional', () => {
		const exported = pkg.exports as Record<string, unknown>;
		expect(exported['./shell']).toEqual({
			types: './dist/shell/index.d.ts',
			svelte: './dist/shell/index.js',
			default: './dist/shell/index.js'
		});
		expect(exported['./test-support']).toEqual({
			types: './dist/test-support/index.d.ts',
			default: './dist/test-support/index.js'
		});
		const peers = pkg.peerDependencies as Record<string, string>;
		const meta = pkg.peerDependenciesMeta as Record<string, { optional?: boolean }>;
		for (const name of ['playwright-core', 'esbuild', '@tailwindcss/node']) {
			expect(peers[name], name).toBeDefined();
			expect(meta[name]?.optional, name).toBe(true);
		}
	});

	it('keeps the account menu and the shell bar where they were', () => {
		expect(components.UserMenu).toBeDefined();
		expect(primitives.ShellBar).toBeDefined();
		expect(primitives.MessageHost).toBeDefined();
		// The toast is MessageHost: the kit carries none of its own.
		expect(Object.keys(shell).filter((name) => /toast|message/i.test(name))).toEqual([]);
	});
});

describe('gawdux 0.14.0 export surface', () => {
	it('exports the stat tiles, the data table and the icon label from primitives', () => {
		for (const name of [
			'StatTile',
			'StatTileStrip',
			'statTileToneClass',
			'DataTable',
			'dataTableAlignClass',
			'isRowClickTarget',
			'IconLabel'
		] as const) {
			expect(primitives[name], `primitives must export ${name}`).toBeDefined();
		}
		// The existing table and badge primitives they build on stay exported.
		for (const name of ['TableContainer', 'SortableHeadCell', 'StatusBadge', 'EmptyStateRow', 'CollectionEmptyState', 'TabTitle'] as const) {
			expect(primitives[name], `primitives must keep exporting ${name}`).toBeDefined();
		}
	});

	it('maps a stat tile tone to its tint for hosts that must match a tile', () => {
		expect(primitives.statTileToneClass('bad')).toContain('bg-red-50');
		expect(primitives.statTileToneClass('ok', true)).toBe('bg-emerald-50 dark:bg-emerald-950/30');
	});
});

describe('gawdux 0.9.0 export surface', () => {
	it('exports the saved views rail, its match helpers and the pill recipe', () => {
		for (const name of [
			'SavedViewsRail',
			'savedViewMatch',
			'sameQuery',
			'normalizeQuery',
			'filterPillClass',
			'FilterPillRow'
		] as const) {
			expect(primitives[name], `primitives must export ${name}`).toBeDefined();
		}
	});

	it('exports the list-state query projection next to initListState', () => {
		for (const name of [
			'listStateQuery',
			'listStateValuesFrom',
			'initListState',
			'applySessionFilters'
		] as const) {
			expect(utils[name], `utils must export ${name}`).toBeDefined();
		}
	});
});

describe('gawdux 0.7.0 export surface', () => {
	it('exports the optional command-bar confirmation presentation without replacing the surface', () => {
		expect(primitives.CommandBarConfirmationPresentation).toBeDefined();
		expect(primitives.ConfirmationCommandSurface).toBeDefined();
	});

	it('exports the confirmation drawer and surface-feedback contracts', () => {
		for (const name of [
			'PageCommandBarConfirm',
			'SurfaceFeedback',
			'SURFACE_FEEDBACK_CONTEXT'
		] as const) {
			expect(primitives[name], `primitives must export ${name}`).toBeDefined();
		}
	});
});

describe('gawdux 0.3.0 export surface', () => {
	it('exports the lifted primitives without dropping any pre-0.3.0 export', () => {
		// New in 0.3.0
		for (const name of [
			'CollectionEmptyState',
			'CommandPalette',
			'ConfirmationCommandSurface',
			'CurrencyCell',
			'DeferredLoadingIndicator',
			'DEFERRED_LOADING_DELAY_MS',
			'DiscardNavigationCommandSurface',
			'MessageHost',
			'PasswordWithRequirements',
			'createPageCommandBarRegistry'
		] as const) {
			expect(primitives[name], `primitives must export ${name}`).toBeDefined();
		}
		// Pre-existing surface stays intact (spot checks across the family).
		for (const name of [
			'Breadcrumbs',
			'ConfirmModal',
			'EmptyStateRow',
			'ListPageScaffold',
			'MasterDetailShell',
			'PageCommandBar',
			'PageFeedback',
			'PageTabs',
			'StatusBadge',
			'TabTitle',
			'PAGE_COMMAND_BAR_CONTEXT',
			'EMPTY_PAGE_COMMAND_BAR_SLOTS'
		] as const) {
			expect(primitives[name], `primitives must keep exporting ${name}`).toBeDefined();
		}
	});

	it('exports the lifted utils without dropping any pre-0.3.0 export', () => {
		for (const name of [
			'MessageCenter',
			'createMessageCenter',
			'createDocumentVisibilitySource',
			'createStorageHiddenConditionPersistence',
			'DEFAULT_MESSAGE_LIFETIMES_MS',
			'APP_MESSAGE_CENTER_CONTEXT',
			'getAppMessageCenter',
			'DiscardNavigationController',
			'DISCARD_NAVIGATION_CONTEXT',
			'navigationTargets',
			'useGuardedGoto'
		] as const) {
			expect(utils[name], `utils must export ${name}`).toBeDefined();
		}
		for (const name of [
			'createSidebarConfig',
			'createEditMode',
			'initListState',
			'createBreadcrumbBuilder',
			'createCancellableScheduler',
			'isBrowser'
		] as const) {
			expect(utils[name], `utils must keep exporting ${name}`).toBeDefined();
		}
	});

	it('keeps the message-center default lifetimes at the platform contract', () => {
		expect(utils.DEFAULT_MESSAGE_LIFETIMES_MS).toEqual({
			success: 4_000,
			info: 6_000,
			warning: null,
			error: null
		});
	});
});

describe('gawdux 0.4.0 export surface (alert-ops)', () => {
	it('exports the alert-ops components and helpers', () => {
		for (const name of [
			'AlertOpsConsole',
			'AlertDetailPanel',
			'AlertGroupTable',
			'FilterRail',
			'ProviderHealthBar',
			'SilenceTable',
			'DEFAULT_ALERT_OPS_COPY',
			'resolveAlertOpsCopy',
			'formatAlertOpsTemplate',
			'resolveAlertOpsView',
			'resolveAlertOpsCollection',
			'hasActiveAlertOpsFilters',
			'alertSeverityBadgeColor',
			'providerStateBadgeColor',
			'formatAlertOpsDuration',
			'formatAlertOpsRelativeTime',
			'formatAlertOpsTimestamp',
			'shortAlertFingerprint',
			'createAlertOpsPoller'
		] as const) {
			expect(alertOps[name], `alert-ops must export ${name}`).toBeDefined();
		}
	});

	it('preserves the alert-ops entry alongside current additive subpaths', () => {
		expect(pkg.exports['./alert-ops']).toEqual({
			types: './dist/alert-ops/index.d.ts',
			svelte: './dist/alert-ops/index.js',
			default: './dist/alert-ops/index.js'
		});

		// The pre-0.4.0 subpaths remain byte-identical.
		expect(pkg.exports['.']).toEqual({
			types: './dist/index.d.ts',
			svelte: './dist/index.js',
			default: './dist/index.js'
		});
		expect(pkg.exports['./components']).toEqual({
			types: './dist/components/index.d.ts',
			svelte: './dist/components/index.js',
			default: './dist/components/index.js'
		});
		expect(pkg.exports['./primitives']).toEqual({
			types: './dist/primitives/index.d.ts',
			svelte: './dist/primitives/index.js',
			default: './dist/primitives/index.js'
		});
		expect(pkg.exports['./types']).toEqual({
			types: './dist/types/index.d.ts',
			default: './dist/types/index.js'
		});
		expect(pkg.exports['./utils']).toEqual({
			types: './dist/utils/index.d.ts',
			default: './dist/utils/index.js'
		});
		expect(pkg.exports['./styles/tokens.css']).toBe('./dist/styles/tokens.css');
		expect(Object.keys(pkg.exports).sort()).toEqual(
			[
				'.',
				'./admin',
				'./alert-ops',
				'./components',
				'./pdf',
				'./primitives',
				'./shell',
				'./styles/tokens.css',
				'./test-support',
				'./types',
				'./utils',
				'./validation'
			].sort()
		);
	});
});

describe('gawdux 0.5.0 export surface (opt-in silence mutation)', () => {
	const COPY_KEYS_0_4_0 = [
		'alertsTab',
		'silencesTab',
		'providerHealthLabel',
		'environmentLabel',
		'planeLabel',
		'allEnvironmentsLabel',
		'allPlanesLabel',
		'refreshLabel',
		'lastRefreshLabel',
		'lastRefreshNever',
		'refreshedJustNow',
		'refreshedMinutesAgo',
		'refreshedHoursAgo',
		'refreshedDaysAgo',
		'providerStateOk',
		'providerStateStale',
		'providerStateUnavailable',
		'providerStatePartial',
		'providerStateLoading',
		'providerStateDenied',
		'filtersLabel',
		'filterEnvironmentLabel',
		'filterPlaneLabel',
		'filterStateLabel',
		'filterSeverityLabel',
		'filterServiceLabel',
		'filterServicePlaceholder',
		'filterTextLabel',
		'filterTextPlaceholder',
		'filterAnyOptionLabel',
		'statusFiring',
		'statusResolved',
		'statusSuppressed',
		'severityCritical',
		'severityWarning',
		'severityInfo',
		'alertsTableCaption',
		'columnSeverity',
		'columnStatus',
		'columnService',
		'columnSummary',
		'columnStarted',
		'columnDuration',
		'columnReceiver',
		'columnFingerprint',
		'ungroupedLabel',
		'durationUnitDays',
		'durationUnitHours',
		'durationUnitMinutes',
		'durationUnitSeconds',
		'loadingLabel',
		'emptyTitle',
		'emptyMessage',
		'noResultsTitle',
		'noResultsMessage',
		'unavailableTitle',
		'unavailableMessage',
		'retryLabel',
		'staleBannerTitle',
		'staleBannerMessage',
		'partialAlertsBanner',
		'partialSilencesBanner',
		'deniedTitle',
		'deniedMessage',
		'detailHeading',
		'detailNoSelection',
		'detailLabelsHeading',
		'detailAnnotationsHeading',
		'detailLinksHeading',
		'detailStartedLabel',
		'detailDurationLabel',
		'detailReceiverLabel',
		'detailFingerprintLabel',
		'detailGroupKeyLabel',
		'detailNameHeader',
		'detailValueHeader',
		'detailNoLabels',
		'detailNoAnnotations',
		'detailNoLinks',
		'blockedLinkTitle',
		'silencesTableCaption',
		'silenceColumnState',
		'silenceColumnMatchers',
		'silenceColumnWindow',
		'silenceColumnCreatedBy',
		'silenceColumnComment',
		'silenceStateActive',
		'silenceStatePending',
		'silenceStateExpired',
		'regexMarkerLabel',
		'silencesEmptyTitle',
		'silencesEmptyMessage'
	] as const;

	const COPY_KEYS_ADDED_0_5_0 = [
		'silenceColumnActions',
		'expireSilence',
		'expireSilenceAccessibleLabel',
		'expireDisabledExpired',
		'silenceAlert',
		'mutationPending',
		'mutationFailed'
	] as const;

	it('adds the silence-expiry predicate while keeping every 0.4.0 alert-ops export', () => {
		expect(alertOps.canExpireAlertOpsSilence).toBeDefined();
		expect(alertOps.canExpireAlertOpsSilence('active')).toBe(true);
		expect(alertOps.canExpireAlertOpsSilence('pending')).toBe(true);
		expect(alertOps.canExpireAlertOpsSilence('expired')).toBe(false);
		expect(alertOps.canExpireAlertOpsSilence('anything-else')).toBe(false);

		for (const name of [
			'AlertOpsConsole',
			'AlertDetailPanel',
			'AlertGroupTable',
			'FilterRail',
			'ProviderHealthBar',
			'SilenceTable',
			'DEFAULT_ALERT_OPS_COPY',
			'resolveAlertOpsCopy',
			'formatAlertOpsTemplate',
			'resolveAlertOpsView',
			'resolveAlertOpsCollection',
			'hasActiveAlertOpsFilters',
			'alertSeverityBadgeColor',
			'providerStateBadgeColor',
			'formatAlertOpsDuration',
			'formatAlertOpsRelativeTime',
			'formatAlertOpsTimestamp',
			'shortAlertFingerprint',
			'createAlertOpsPoller'
		] as const) {
			expect(alertOps[name], `alert-ops must keep exporting ${name}`).toBeDefined();
		}
	});

	it('extends AlertOpsCopy additively: the 0.4.0 keys are untouched, the mutation strings are new', () => {
		const copy = alertOps.DEFAULT_ALERT_OPS_COPY as unknown as Record<string, string>;
		for (const key of COPY_KEYS_0_4_0) {
			expect(typeof copy[key], `copy must keep ${key}`).toBe('string');
		}
		// Spot-check that the shipped 0.4.0 defaults are byte-identical.
		expect(copy['silencesTableCaption']).toBe('Silences');
		expect(copy['silenceColumnComment']).toBe('Comment');
		expect(copy['silencesEmptyMessage']).toBe('There are no silences for the selected environment and plane.');
		expect(copy['detailNoSelection']).toBe('Select an alert to see its details.');

		const added = Object.keys(copy).filter(
			(key) => !(COPY_KEYS_0_4_0 as readonly string[]).includes(key)
		);
		expect(added.sort()).toEqual([...COPY_KEYS_ADDED_0_5_0].sort());
		expect(copy['expireSilence']).toBe('Expire silence');
		expect(copy['silenceAlert']).toBe('Silence this alert');
		expect(copy['expireSilenceAccessibleLabel']).toContain('{matchers}');
	});

	it('retains silence mutation in the alert-ops subpath', () => {
		expect(pkg.exports['./alert-ops']).toEqual({
			types: './dist/alert-ops/index.d.ts',
			svelte: './dist/alert-ops/index.js',
			default: './dist/alert-ops/index.js'
		});
		expect(Object.keys(pkg.exports).sort()).toEqual(
			[
				'.',
				'./admin',
				'./alert-ops',
				'./components',
				'./pdf',
				'./primitives',
				'./shell',
				'./styles/tokens.css',
				'./test-support',
				'./types',
				'./utils',
				'./validation'
			].sort()
		);
	});
});

describe('admin export surface', () => {
	it('exposes the supported administration blocks through the admin subpath', async () => {
		expect(pkg.exports['./admin']).toEqual({
			types: './dist/admin/index.d.ts',
			svelte: './dist/admin/index.js',
			default: './dist/admin/index.js'
		});
		const admin = await import('../src/lib/admin/index');
		expect(Object.keys(admin).sort()).toEqual(
			[
				'AiKnowledgePanel',
				'AiSkillsPanel',
				'AiUsageBars',
				'AiUsageReport',
				'AuditHistoryTable',
				'BotConfigAssignments',
				'BotConfigContentFields',
				'BotConfigFields',
				'BotConfigView',
				'BotContextCard',
				'BotIdentityHeader',
				'BotRail',
				'BotToolAccess',
				'DEFAULT_MEMBER_ACCESS_COPY',
				'MemberAccessCard',
				'RoleMembersCard',
				'SecurityActivityList',
				'botInitials'
			].sort()
		);
	});
});

describe('column icons export surface (unreleased)', () => {
	it('exports HeadCell beside SortableHeadCell, and keeps HeadLabel internal', () => {
		expect(primitives.HeadCell).toBeDefined();
		expect(primitives.SortableHeadCell).toBeDefined();
		expect((primitives as Record<string, unknown>).HeadLabel).toBeUndefined();
		expect((root as Record<string, unknown>).HeadLabel).toBeUndefined();
	});
});

describe('gawdux 0.47.0 export surface', () => {
	it("exports the phone sort a card's register draws itself, beside the toolbars that take it", () => {
		expect(primitives.ListPhoneSort).toBeDefined();
		expect(primitives.FilterBar).toBeDefined();
		expect(primitives.ListQueryBar).toBeDefined();
	});
});
