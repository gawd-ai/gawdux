// Shared props of the shell fixtures: one person, one trail, one rail.
import { ChevronRightOutline, ClipboardListOutline, CogOutline, FolderOutline, LockOutline } from 'flowbite-svelte-icons';
import type { SidebarConfig } from '../../../src/lib/types/sidebar.types';
import type { PageCrumb } from '../../../src/lib/shell/app-trail';

export const RECORD_TRAIL: PageCrumb[] = [
	{ label: 'Audit', href: '/app/audit', icon: ClipboardListOutline },
	{ label: 'Reviews', href: '/app/reviews', icon: ChevronRightOutline },
	{ label: 'Change controls', href: '/app/reviews/folder/5', icon: ChevronRightOutline },
	{
		label: 'CC-0003 · Review deployment gate-shots and the evidence',
		icon: ChevronRightOutline
	}
];

export const PERSON = {
	initials: 'QA',
	name: 'Quinn Adler',
	email: 'quinn@example.test',
	roleLabels: ['Quality'],
	accessLabel: 'Member',
	profileHref: '/app/profile',
	signOutAction: '/signoff',
	product: 'Example',
	versionLabel: '1.0',
	versionTooltip: 'Reviewed build'
};

export const RAIL: SidebarConfig = {
	rootItems: [{ id: 'documents', label: 'Documents', href: '/app/documents', icon: FolderOutline }],
	groups: [],
	showToggleAll: false
} as unknown as SidebarConfig;

/**
 * A rail whose labels are more than one word, at a host's usual width: root
 * items, one of them long, and a group with a long label.
 */
export const WORDY_RAIL: SidebarConfig = {
	rootItems: [
		{ id: 'connections', label: 'Agent connections', href: '/app/agent-connections', icon: ClipboardListOutline, order: 10 },
		{ id: 'documents', label: 'Documents', href: '/app/documents', icon: FolderOutline, order: 20 },
		{ id: 'rooms', label: 'Shared rooms', href: '/app/shared-rooms', icon: LockOutline, order: 30 },
		{
			id: 'long',
			label: 'Change controls and deployment reviews',
			href: '/app/change-controls',
			icon: ClipboardListOutline,
			order: 40
		},
		{ id: 'settings', label: 'Settings', href: '/app/settings', icon: CogOutline, order: 60 }
	],
	groups: [
		{
			id: 'library',
			label: 'Reference library',
			icon: FolderOutline,
			order: 50,
			items: [{ id: 'methods', label: 'Standard methods', href: '/app/library/methods' }]
		}
	],
	expandedWidth: 224,
	collapsedWidth: 64,
	showToggleAll: false
};
