import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import postcss, { type AtRule } from 'postcss';
import listQueryBarSource from '../src/lib/primitives/ListQueryBar.svelte?raw';
import FilterPillRow from '../src/lib/primitives/FilterPillRow.svelte';
import ListQueryBar from '../src/lib/primitives/ListQueryBar.svelte';
import SearchInput from '../src/lib/primitives/SearchInput.svelte';
import StatusBadge from '../src/lib/primitives/StatusBadge.svelte';

const advancedFilters = createRawSnippet(() => ({
	render: () =>
		'<div><label for="owner-filter">Owner</label><select id="owner-filter"><option>Any</option></select></div>'
}));

const quickFilters = createRawSnippet(() => ({
	render: () => '<div data-testid="quick-filters">Quick filters</div>'
}));

const sort = {
	keys: [
		{ key: 'issued', label: 'Issued', order: 'date' as const },
		{ key: 'name', label: 'Name' },
		{ key: 'total', label: 'Total', order: 'number' as const }
	],
	field: 'issued',
	direction: 'desc' as const,
	onsort: vi.fn()
};

afterEach(() => cleanup());

describe('SearchInput', () => {
	it('preserves focus when its clear button removes the query', async () => {
		const onclear = vi.fn();
		render(SearchInput, { props: { value: 'alpha', onclear } });

		const input = screen.getByRole('textbox', { name: 'Search' });
		await fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));

		expect(input).toHaveProperty('value', '');
		expect(document.activeElement).toBe(input);
		expect(onclear).toHaveBeenCalledOnce();
	});

	it('submits on Enter and exposes a labelled busy state', async () => {
		const onsubmit = vi.fn();
		render(SearchInput, {
			props: {
				value: 'release',
				busy: true,
				busyLabel: 'Loading records',
				onsubmit
			}
		});

		const input = screen.getByRole('textbox', { name: 'Search' });
		expect(input.getAttribute('aria-busy')).toBe('true');
		expect(screen.getByRole('status').textContent).toBe('Loading records');

		await fireEvent.keyDown(input, { key: 'Enter' });
		expect(onsubmit).toHaveBeenCalledWith('release');
	});

	it('puts autocomplete semantics on the input and lets callers own handled keys', async () => {
		const onsubmit = vi.fn();
		const onkeydown = vi.fn((event: KeyboardEvent) => event.preventDefault());
		render(SearchInput, {
			props: {
				value: 'tenant',
				role: 'combobox',
				ariaControls: 'tenant-options',
				ariaExpanded: true,
				ariaAutocomplete: 'list',
				ariaActiveDescendant: 'tenant-option-2',
				ariaInvalid: true,
				ariaDescribedby: 'tenant-error',
				autocomplete: 'organization',
				clearLabel: 'Clear tenant search',
				onkeydown,
				onsubmit
			}
		});

		const input = screen.getByRole('combobox', { name: 'Search' });
		expect(input.getAttribute('aria-controls')).toBe('tenant-options');
		expect(input.getAttribute('aria-expanded')).toBe('true');
		expect(input.getAttribute('aria-autocomplete')).toBe('list');
		expect(input.getAttribute('aria-activedescendant')).toBe('tenant-option-2');
		expect(input.getAttribute('aria-invalid')).toBe('true');
		expect(input.getAttribute('aria-describedby')).toBe('tenant-error');
		expect(input.getAttribute('autocomplete')).toBe('organization');
		expect(screen.getByRole('button', { name: 'Clear tenant search' })).toBeTruthy();

		await fireEvent.keyDown(input, { key: 'Enter' });
		expect(onkeydown).toHaveBeenCalledOnce();
		expect(onsubmit).not.toHaveBeenCalled();
	});
});

	describe('StatusBadge', () => {
	it('renders its presentation directly while preserving caller classes', () => {
		render(StatusBadge, {
			props: { color: 'green', label: 'Ready', rounded: false, class: 'px-1 !py-0' }
		});

		const badge = screen.getByText('Ready');
		expect(badge.tagName).toBe('SPAN');
		expect(badge.classList.contains('bg-green-100')).toBe(true);
		expect(badge.classList.contains('rounded')).toBe(true);
		expect(badge.classList.contains('px-1')).toBe(true);
		expect(badge.classList.contains('px-2.5')).toBe(false);
		expect(badge.classList.contains('!py-0')).toBe(true);
	});
});

describe('ListQueryBar', () => {
	it('discloses advanced filters and renders active-filter controls', async () => {
		let focusWhenRemoved: Element | null = null;
		let focusWhenReset: Element | null = null;
		const onRemoveFilter = vi.fn(() => (focusWhenRemoved = document.activeElement));
		const onResetFilters = vi.fn(() => (focusWhenReset = document.activeElement));
		render(ListQueryBar, {
			props: {
				advancedFilters,
				quickFilters,
				sort,
				activeFilters: [{ id: 'status', label: 'Status', value: 'Open' }],
				onRemoveFilter,
				onResetFilters
			}
		});

		expect(screen.getByTestId('quick-filters')).toBeTruthy();
		expect(screen.queryByLabelText('Sort by')).toBeNull();
		// The result count belongs to the pagination pill alone. The query bar
		// used to carry a duplicate of it; asserting the absence keeps it gone.
		expect(screen.queryAllByRole('status')).toHaveLength(0);
		expect(screen.queryByRole('region', { name: 'Filters' })).toBeNull();

		await fireEvent.click(screen.getByRole('button', { name: 'Filters, 1 active filter' }));
		expect(screen.getByRole('region', { name: 'Filters' })).toBeTruthy();
		expect(screen.getByLabelText('Owner').closest('.list-query-advanced-grid')).toBeTruthy();
		expect(screen.getByLabelText('Sort by')).toBeTruthy();

		const input = screen.getByRole('textbox', { name: 'Search' });
		await fireEvent.click(screen.getByRole('button', { name: 'Remove Status: Open filter' }));
		expect(onRemoveFilter).toHaveBeenCalledWith({
			id: 'status',
			label: 'Status',
			value: 'Open'
		});
		expect(focusWhenRemoved).toBe(input);

		await fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
		expect(onResetFilters).toHaveBeenCalledOnce();
		expect(focusWhenReset).toBe(input);
	});

	it('focuses with slash and handles Escape as query-first then panel-close', async () => {
		const onclear = vi.fn();
		render(ListQueryBar, {
			props: { value: 'needle', filtersOpen: true, advancedFilters, onclear }
		});
		const input = screen.getByRole('textbox', { name: 'Search' });
		const outside = document.createElement('button');
		document.body.append(outside);
		outside.focus();

		await fireEvent.keyDown(outside, { key: '/' });
		expect(document.activeElement).toBe(input);

		await fireEvent.keyDown(input, { key: 'Escape' });
		expect(input).toHaveProperty('value', '');
		expect(onclear).toHaveBeenCalledOnce();
		expect(screen.getByRole('region', { name: 'Filters' })).toBeTruthy();

		await fireEvent.keyDown(input, { key: 'Escape' });
		expect(screen.queryByRole('region', { name: 'Filters' })).toBeNull();
		expect(document.activeElement).toBe(input);
		outside.remove();
	});

	it('marks a sort-only disclosure as tablet-only', async () => {
		render(ListQueryBar, { props: { sort } });

		const disclosure = screen.getByRole('button', { name: 'Sort' });
		expect(disclosure.classList.contains('list-query-sort-only')).toBe(true);
		expect(disclosure.getAttribute('title')).toBe('Sort');
		expect(screen.queryByLabelText('Sort by')).toBeNull();

		await fireEvent.click(disclosure);
		const panel = screen.getByRole('region', { name: 'Sort' });
		expect(panel.classList.contains('list-query-sort-only')).toBe(true);
		expect(screen.getByLabelText('Sort by')).toBeTruthy();
	});

	it("offers the register's sort as the house phone sort: its keys, its field and direction", async () => {
		const onsort = vi.fn();
		render(ListQueryBar, { props: { sort: { ...sort, onsort }, filtersOpen: true } });

		const select = screen.getByLabelText('Sort by') as HTMLSelectElement;
		expect([...select.options].map((option) => option.textContent)).toEqual([
			'Issued: latest first',
			'Issued: earliest first',
			'Name: A to Z',
			'Name: Z to A',
			'Total: highest first',
			'Total: lowest first'
		]);
		expect(select.value).toBe('issued:desc');
		expect(select.closest('[data-list-phone-sort]')).toBeTruthy();

		select.value = 'name:desc';
		await fireEvent.change(select);
		expect(onsort).toHaveBeenCalledWith('name', 'desc');
	});

	it("reads the register's own order before a key is chosen", () => {
		render(ListQueryBar, { props: { sort: { ...sort, field: '' }, filtersOpen: true } });
		const select = screen.getByLabelText('Sort by') as HTMLSelectElement;
		expect(select.selectedOptions[0]?.textContent).toBe('Default order');
		expect(select.selectedOptions[0]?.disabled).toBe(true);
	});

	it('draws no phone sort for a register with no sort keys', () => {
		render(ListQueryBar, { props: { sort: { ...sort, keys: [] } } });
		expect(screen.queryByRole('button', { name: 'Sort' })).toBeNull();
	});

	it('assigns the slash shortcut to only the first visible mounted bar', async () => {
		render(ListQueryBar, { props: { ariaLabel: 'First search' } });
		render(ListQueryBar, { props: { ariaLabel: 'Second search' } });

		await fireEvent.keyDown(window, { key: '/' });
		expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'First search' }));
	});
});

describe('FilterPillRow', () => {
	it('keeps the caller API while exposing one quick-filter group', async () => {
		const onSelect = vi.fn();
		render(FilterPillRow, {
			props: {
				pills: [
					{ id: 'all', label: 'All', count: 8 },
					{ id: 'open', label: 'Open', count: 3 }
				],
				selected: 'all',
				onSelect
			}
		});

		expect(screen.getByRole('group', { name: 'Quick filters' })).toBeTruthy();
		expect(screen.getByRole('button', { name: 'All 8' }).getAttribute('aria-pressed')).toBe('true');
		await fireEvent.click(screen.getByRole('button', { name: 'Open 3' }));
		expect(onSelect).toHaveBeenCalledWith('open');
	});
});


describe('ListQueryBar on a phone: the filter button at the end of the pill row', () => {
	const css = listQueryBarSource.slice(
		listQueryBarSource.indexOf('<style>') + 7,
		listQueryBarSource.lastIndexOf('</style>')
	);
	const root = postcss.parse(css);
	const decls = (selector: string, media: string) => {
		const found: Record<string, string> = {};
		root.walkRules((rule) => {
			const parent = rule.parent as AtRule | undefined;
			if (parent?.type !== 'atrule' || parent.params !== media) return;
			if (!rule.selectors.map((s) => s.trim()).includes(selector)) return;
			rule.walkDecls((decl) => {
				found[decl.prop] = decl.value;
			});
		});
		return found;
	};

	it('gives the search its own line and the pills the room beside the filter button', () => {
		// The search takes a line of its own only when pills follow it.
		expect(decls('.list-query-search:has(~ .list-query-quick-filters)', '(max-width: 640px)')).toMatchObject({
			'flex-basis': '100%'
		});
		// The pills take what the filter button leaves and scroll inside it;
		// they never take the whole line and push the button onto one of its own.
		expect(decls('.list-query-quick-filters', '(max-width: 640px)')).toEqual({
			flex: '1 1 0%',
			'min-width': '0'
		});
	});

	it('marks the search box and keeps the button after the pills', () => {
		render(ListQueryBar, {
			props: {
				quickFilters: createRawSnippet(() => ({ render: () => '<div data-testid="pills">pills</div>' })),
				advancedFilters: createRawSnippet(() => ({ render: () => '<div>fields</div>' }))
			}
		});
		const row = screen.getByTestId('pills').closest('.list-query-quick-filters')!.parentElement!;
		const parts = Array.from(row.children, (child) =>
			child.classList.contains('list-query-search')
				? 'search'
				: child.classList.contains('list-query-quick-filters')
					? 'pills'
					: child.classList.contains('list-query-filter-button')
						? 'filter'
						: 'other'
		);
		expect(parts).toEqual(['search', 'pills', 'filter']);
	});
});

describe('ListQueryBar without a search', () => {
	const pills = createRawSnippet(() => ({
		render: () => '<div data-testid="pills"><button type="button">All</button></div>'
	}));

	function parts() {
		const row = screen.getByTestId('pills').closest('.list-query-quick-filters')!.parentElement!;
		return Array.from(row.children, (child) =>
			child.classList.contains('list-query-search')
				? 'search'
				: child.classList.contains('list-query-quick-filters')
					? 'pills'
					: child.classList.contains('list-query-filter-button')
						? 'filter'
						: 'other'
		);
	}

	it('draws no search: the pills start the line and the filter button keeps its end', () => {
		render(ListQueryBar, { props: { search: false, quickFilters: pills, advancedFilters } });
		expect(screen.queryByRole('textbox')).toBeNull();
		expect(document.querySelector('.list-query-search')).toBeNull();
		expect(parts()).toEqual(['pills', 'filter']);
		expect(screen.getByRole('button', { name: 'Filters' }).classList.contains('list-query-filter-end')).toBe(true);
		expect(document.querySelector('.list-query-quick-filters')!.classList.contains('list-query-quick-filters-lead')).toBe(true);
	});

	it('pushes the filter button to the line end and lets the pills give way to it', () => {
		const css = postcss.parse(
			listQueryBarSource.slice(listQueryBarSource.indexOf('<style>') + 7, listQueryBarSource.lastIndexOf('</style>'))
		);
		const top = (selector: string) => {
			const found: Record<string, string> = {};
			css.walkRules((rule) => {
				if (rule.parent?.type !== 'root' || !rule.selectors.includes(selector)) return;
				rule.walkDecls((decl) => {
					found[decl.prop] = decl.value;
				});
			});
			return found;
		};
		expect(top('.list-query-filter-end')).toEqual({ 'margin-left': 'auto' });
		expect(top('.list-query-quick-filters-lead')).toEqual({ flex: '1 1 0%', 'min-width': '0' });
	});

	it('keeps a searched bar as it was', () => {
		render(ListQueryBar, { props: { quickFilters: pills, advancedFilters } });
		expect(parts()).toEqual(['search', 'pills', 'filter']);
		expect(screen.getByRole('button', { name: 'Filters' }).classList.contains('list-query-filter-end')).toBe(false);
		expect(document.querySelector('.list-query-quick-filters-lead')).toBeNull();
	});

	it('takes no slash: the key does nothing, and a searched bar after it keeps it', async () => {
		render(ListQueryBar, { props: { search: false, quickFilters: pills, advancedFilters } });
		const outside = document.createElement('button');
		document.body.append(outside);
		outside.focus();
		const slash = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
		outside.dispatchEvent(slash);
		expect(slash.defaultPrevented).toBe(false);
		expect(document.activeElement).toBe(outside);

		render(ListQueryBar, { props: { ariaLabel: 'Second search' } });
		await fireEvent.keyDown(outside, { key: '/' });
		expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Second search' }));
		outside.remove();
	});

	it('closes its open panel with Escape and returns focus to the filter button', async () => {
		render(ListQueryBar, { props: { search: false, filtersOpen: true, advancedFilters, value: 'stale' } });
		const owner = screen.getByLabelText('Owner');
		owner.focus();
		await fireEvent.keyDown(owner, { key: 'Escape' });
		expect(screen.queryByRole('region', { name: 'Filters' })).toBeNull();
		expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Filters' }));
	});

	it('returns focus to the filter button when a filter is removed or the filters reset', async () => {
		let focusWhenRemoved: Element | null = null;
		let focusWhenReset: Element | null = null;
		render(ListQueryBar, {
			props: {
				search: false,
				advancedFilters,
				activeFilters: [{ id: 'person', label: 'Person', value: 'A. Reader' }],
				onRemoveFilter: () => (focusWhenRemoved = document.activeElement),
				onResetFilters: () => (focusWhenReset = document.activeElement)
			}
		});
		const button = screen.getByRole('button', { name: 'Filters, 1 active filter' });
		await fireEvent.click(screen.getByRole('button', { name: 'Remove Person: A. Reader filter' }));
		expect(focusWhenRemoved).toBe(button);
		await fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
		expect(focusWhenReset).toBe(button);
	});

	it('with no filter button, returns focus to the pressed pill when a filter goes', async () => {
		let focusWhenRemoved: Element | null = null;
		let focusWhenReset: Element | null = null;
		render(ListQueryBar, {
			props: {
				search: false,
				quickFilters: createRawSnippet(() => ({
					render: () =>
						'<div><button type="button" aria-pressed="false">All</button><button type="button" aria-pressed="true">Mine</button></div>'
				})),
				activeFilters: [{ id: 'person', label: 'Person', value: 'A. Reader' }],
				onRemoveFilter: () => (focusWhenRemoved = document.activeElement),
				onResetFilters: () => (focusWhenReset = document.activeElement)
			}
		});
		expect(screen.queryByRole('button', { name: /Filters/ })).toBeNull();
		const pressed = screen.getByRole('button', { name: 'Mine' });
		await fireEvent.click(screen.getByRole('button', { name: 'Remove Person: A. Reader filter' }));
		expect(focusWhenRemoved).toBe(pressed);
		await fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
		expect(focusWhenReset).toBe(pressed);
	});

	it('with no filter button and no pills, returns focus to the bar itself', async () => {
		let focusWhenRemoved: Element | null = null;
		const view = render(ListQueryBar, {
			props: {
				search: false,
				activeFilters: [{ id: 'person', label: 'Person', value: 'A. Reader' }],
				onRemoveFilter: () => (focusWhenRemoved = document.activeElement)
			}
		});
		const bar = view.container.querySelector<HTMLElement>('[data-gawdux-list-query-bar]')!;
		await fireEvent.click(screen.getByRole('button', { name: 'Remove Person: A. Reader filter' }));
		expect(focusWhenRemoved).toBe(bar);
		// Focusable by the code alone, never a stop in the tab order.
		expect(bar.getAttribute('tabindex')).toBe('-1');
	});

	it('leaves a bar with a search or a filter button out of the focus order as it was', () => {
		const view = render(ListQueryBar, { props: { search: false, advancedFilters } });
		expect(view.container.querySelector('[data-gawdux-list-query-bar]')!.hasAttribute('tabindex')).toBe(false);
		cleanup();
		const searched = render(ListQueryBar, { props: {} });
		expect(searched.container.querySelector('[data-gawdux-list-query-bar]')!.hasAttribute('tabindex')).toBe(false);
	});
});
