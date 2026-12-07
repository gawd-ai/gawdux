/**
 * Every decision pair is drawn one way (the rulebook's "One action pair"):
 * Cancel with the house's cancel icon (BanOutline) before its word, the act
 * with its icon before its label, the act's icon the host's or the check
 * (CheckOutline). PageCommandBarConfirm drew its Cancel and its act (Abort,
 * Retire) with no icon while edit mode and the host's drawers drew both
 * with theirs, and a PageCommandBarPair given no icon drew none; now the
 * pair draws them by default and PageCommandBarConfirm takes the act's icon
 * as `confirmIcon` (a confirmation request as `confirmIcon` too).
 */
import { cleanup, render, screen } from '@testing-library/svelte';
import type { Component } from 'svelte';
import { createClassComponent } from 'svelte/legacy';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BanOutline, CheckOutline, TrashBinOutline } from 'flowbite-svelte-icons';
import ConfirmationCommandSurface from '../src/lib/primitives/ConfirmationCommandSurface.svelte';
import PageActionBar from '../src/lib/primitives/PageActionBar.svelte';
import PageCommandBarConfirm from '../src/lib/primitives/PageCommandBarConfirm.svelte';
import PageCommandBarPair from '../src/lib/primitives/PageCommandBarPair.svelte';

afterEach(() => {
	cleanup();
	document.body.innerHTML = '';
});

/** An icon's drawing: its paths, which tell one icon from another. */
function drawing(svg: Element | null): string | null {
	if (!svg) return null;
	return [...svg.querySelectorAll('path')].map((path) => path.getAttribute('d')).join(' ');
}

/** What an icon component draws on its own. */
function drawingOf(icon: Component): string {
	const { container, unmount } = render(icon as Component<Record<string, unknown>>);
	const drawn = drawing(container.querySelector('svg'))!;
	unmount();
	return drawn;
}

const icons = () => ({
	ban: drawingOf(BanOutline as unknown as Component),
	check: drawingOf(CheckOutline as unknown as Component),
	trash: drawingOf(TrashBinOutline as unknown as Component)
});

/** A button's icon (an svg before its word, the bar's 16px icon) and its words. */
function pairButton(name: string) {
	const button = screen.getByRole('button', { name });
	const svg = button.querySelector('svg');
	return {
		icon: drawing(svg),
		sized: svg?.classList.contains('top-action-icons') ?? false,
		first: button.firstElementChild === svg,
		words: button.textContent?.trim()
	};
}

describe('every decision pair is drawn one way', () => {
	it("draws a confirmation's Cancel with the cancel icon and its act with the check", () => {
		const { ban, check } = icons();
		render(PageCommandBarConfirm, {
			props: { title: 'Abort rollout', confirmLabel: 'Abort', confirmColor: 'red', onconfirm: vi.fn(), oncancel: vi.fn() }
		});
		expect(pairButton('Cancel')).toEqual({ icon: ban, sized: true, first: true, words: 'Cancel' });
		expect(pairButton('Abort')).toEqual({ icon: check, sized: true, first: true, words: 'Abort' });
	});

	it("draws a confirmation's act with the icon the host gives", () => {
		const { ban, trash } = icons();
		render(PageCommandBarConfirm, {
			props: {
				title: 'Delete “North door”?',
				confirmLabel: 'Delete',
				confirmIcon: TrashBinOutline,
				onconfirm: vi.fn(),
				oncancel: vi.fn()
			}
		});
		expect(pairButton('Cancel').icon).toBe(ban);
		expect(pairButton('Delete').icon).toBe(trash);
	});

	it("draws a confirmation request's act with its icon", () => {
		const { trash } = icons();
		createClassComponent({
			component: ConfirmationCommandSurface,
			target: document.body,
			props: {
				request: {
					id: 1,
					title: 'Delete folder?',
					confirmLabel: 'Delete folder',
					confirmIcon: TrashBinOutline,
					focusTarget: null
				},
				busy: false,
				error: null,
				onconfirm: vi.fn(),
				oncancel: vi.fn()
			}
		});
		expect(pairButton('Delete folder').icon).toBe(trash);
	});

	it('draws a pair given no icons as a confirmation and edit mode draw theirs', () => {
		const { ban, check } = icons();
		render(PageCommandBarPair, { props: { label: 'Add device', onact: vi.fn(), oncancel: vi.fn() } });
		const pair = { cancel: pairButton('Cancel'), act: pairButton('Add device') };
		cleanup();
		render(PageActionBar, {
			props: {
				editMode: { isEditing: true, canEdit: true, saving: false, onSave: vi.fn(), onCancel: vi.fn(), onEdit: vi.fn() }
			}
		});
		const edit = { cancel: pairButton('Cancel'), act: pairButton('Save') };
		expect(pair.cancel).toEqual({ icon: ban, sized: true, first: true, words: 'Cancel' });
		expect(pair.act).toEqual({ icon: check, sized: true, first: true, words: 'Add device' });
		expect({ cancel: pair.cancel.icon, act: pair.act.icon }).toEqual({ cancel: edit.cancel.icon, act: edit.act.icon });
	});

	it("keeps a host's own icons on a pair", () => {
		const { trash } = icons();
		render(PageCommandBarPair, {
			props: { label: 'Remove', tone: 'red', actIcon: TrashBinOutline, onact: vi.fn(), oncancel: vi.fn() }
		});
		expect(pairButton('Remove').icon).toBe(trash);
	});
});
