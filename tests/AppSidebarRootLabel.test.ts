import { cleanup, render } from '@testing-library/svelte';
import { afterEach, describe, expect, it } from 'vitest';
import { ChartOutline } from 'flowbite-svelte-icons';
import AppSidebar from '../src/lib/components/AppSidebar.svelte';
import type { SidebarConfig } from '../src/lib/types/sidebar.types';

afterEach(() => cleanup());

const config: SidebarConfig = {
	rootItems: [
		{ id: 'connections', label: 'Agent connections', href: '/app/agent-connections', icon: ChartOutline },
		{ id: 'documents', label: 'Documents', href: '/app/documents', icon: ChartOutline }
	]
};

describe('AppSidebar root item label', () => {
	it('is one line that shrinks with the rail and ends in an ellipsis, as a group label is', () => {
		const { container } = render(AppSidebar, {
			props: { config, activeUrl: '/elsewhere', initialOpen: true }
		});
		const link = container.querySelector('a[href="/app/agent-connections"]') as HTMLAnchorElement;
		const label = link.querySelector(':scope > span') as HTMLSpanElement;
		expect(label.textContent).toBe('Agent connections');
		for (const cls of ['flex-1', 'min-w-0', 'ms-3', 'whitespace-nowrap', 'overflow-hidden', 'text-ellipsis']) {
			expect(label.classList.contains(cls), cls).toBe(true);
		}
	});

});
