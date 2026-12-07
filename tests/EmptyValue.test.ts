import { cleanup, render } from '@testing-library/svelte';
import { afterEach, describe, expect, it } from 'vitest';
import EmptyValue from '../src/lib/primitives/EmptyValue.svelte';
import ReadonlyField from '../src/lib/primitives/ReadonlyField.svelte';
import { isEmptyValueMark } from '../src/lib/primitives/empty-value';

afterEach(() => cleanup());

describe('an empty value', () => {
	it('takes a lone dash as a placeholder mark, and nothing else', () => {
		for (const mark of ['-', '\u2013', '\u2014', '\u2212', ' \u2014 ']) expect(isEmptyValueMark(mark)).toBe(true);
		for (const text of ['', ' ', '--', 'None', 'Not set', '0', null, undefined]) expect(isEmptyValueMark(text)).toBe(false);
	});

	it("draws the host's mark in the house's empty value", () => {
		const { container } = render(EmptyValue, { props: { mark: '\u2014' } });
		const mark = container.querySelector('[data-empty-value]')!;
		expect(mark.classList.contains('gawdux-empty-value')).toBe(true);
		expect(mark.textContent).toBe('\u2014');
	});

	it("draws ReadonlyField's missing value as the empty value when it is a lone mark", () => {
		const cases = [
			{ props: { label: 'Soak', value: null }, text: '-', empty: true },
			{ props: { label: 'Soak', value: '', emptyText: '\u2014' }, text: '\u2014', empty: true },
			{ props: { label: 'Window', value: undefined, emptyText: 'Not set' }, text: 'Not set', empty: false },
			{ props: { label: 'Soak', value: 0 }, text: '0', empty: false },
			{ props: { label: 'Soak', value: '1 min' }, text: '1 min', empty: false }
		];
		for (const { props, text, empty } of cases) {
			const { container } = render(ReadonlyField, { props });
			const value = container.querySelector('.readonly-value')!;
			expect(value.textContent?.trim()).toBe(text);
			expect(value.querySelector('.gawdux-empty-value') !== null).toBe(empty);
			cleanup();
		}
	});
});
