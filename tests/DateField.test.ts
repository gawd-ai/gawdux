import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import DateField from '../src/lib/primitives/DateField.svelte';
import Harness from './fixtures/DateFieldHarness.svelte';

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	delete (HTMLInputElement.prototype as Partial<HTMLInputElement>).showPicker;
});

function field() {
	return screen.getByRole('textbox', { name: 'Due' }) as HTMLInputElement;
}
const out = (what: string) => document.querySelector(`[data-${what}]`)!.textContent;
const picker = () => document.querySelector<HTMLInputElement>('input[type="date"]')!;

async function type(input: HTMLInputElement, text: string) {
	await fireEvent.input(input, { target: { value: text } });
	await tick();
}
async function leave(input: HTMLInputElement) {
	await fireEvent.blur(input);
	await tick();
}

describe('DateField', () => {
	it('shows its value as YYYY-MM-DD in a text field, labelled by the page', () => {
		render(Harness, { props: { initial: '2026-12-05' } });
		const input = field();
		expect(input.value).toBe('2026-12-05');
		expect(input.type).toBe('text');
		expect(input.getAttribute('placeholder')).toBe('YYYY-MM-DD');
		expect(input.getAttribute('inputmode')).toBe('text');
		expect(input.getAttribute('autocomplete')).toBe('off');
		const description = document.getElementById(input.getAttribute('aria-describedby')!.split(' ')[0]!)!;
		expect(description.textContent).toBe('Year, month and day, for example 2026-12-05');
		// The browser's own date input is the picker only: out of the tab order and hidden from assistive technology.
		expect(picker().getAttribute('tabindex')).toBe('-1');
		expect(picker().getAttribute('aria-hidden')).toBe('true');
	});

	it('takes the value as it is typed, and the text takes its shape once left', async () => {
		render(Harness, { props: { initial: '' } });
		const input = field();
		for (const text of ['2026-12-5', '2026/12/05', '2026.12.05', '20261205']) {
			await type(input, text);
			expect(out('value'), text).toBe('2026-12-05');
			expect(input.value, 'the text stays as typed while the field is used').toBe(text);
		}
		await leave(input);
		expect(input.value).toBe('2026-12-05');
	});

	it('takes the shape on Enter too', async () => {
		render(Harness, { props: { initial: '' } });
		const input = field();
		await type(input, '2026-3-7');
		await fireEvent.keyDown(input, { key: 'Enter' });
		await tick();
		expect(input.value).toBe('2026-03-07');
		expect(out('changes')).toBe('2026-03-07');
	});

	it('leaves the value empty for text that is not a date, and says so once the field is left', async () => {
		render(Harness, { props: { initial: '2026-12-05' } });
		const input = field();
		await type(input, '12/05/2026');
		expect(out('value')).toBe('');
		// Not yet left: no message while typing.
		expect(input.getAttribute('aria-invalid')).toBeNull();
		expect(screen.queryByRole('alert')).toBeNull();
		await leave(input);
		expect(out('invalid')).toBe('true');
		expect(input.getAttribute('aria-invalid')).toBe('true');
		expect(input.value, 'text that is not a date is left as typed').toBe('12/05/2026');
		const alert = screen.getByRole('alert');
		expect(alert.textContent?.trim()).toBe('Enter a date as YYYY-MM-DD.');
		expect(input.getAttribute('aria-describedby')!.split(' ')).toContain(alert.id);
		// Put right, the message goes at once.
		await type(input, '2026-02-28');
		expect(out('value')).toBe('2026-02-28');
		expect(out('invalid')).toBe('false');
		expect(screen.queryByRole('alert')).toBeNull();
	});

	it('marks an impossible date invalid', async () => {
		render(Harness, { props: { initial: '' } });
		const input = field();
		await type(input, '2026-02-30');
		await leave(input);
		expect(out('value')).toBe('');
		expect(input.getAttribute('aria-invalid')).toBe('true');
	});

	it('is empty, not invalid, with no text', async () => {
		render(Harness, { props: { initial: '2026-12-05' } });
		const input = field();
		await type(input, '');
		await leave(input);
		expect(out('value')).toBe('');
		expect(out('invalid')).toBe('false');
	});

	it('holds a date outside min to max invalid, and says the range', async () => {
		render(Harness, { props: { initial: '', min: '2026-12-01', max: '2026-12-31' } });
		const input = field();
		await type(input, '2027-01-04');
		expect(out('value'), 'a date out of range is no value').toBe('');
		await leave(input);
		expect(input.value).toBe('2027-01-04');
		expect(input.getAttribute('aria-invalid')).toBe('true');
		expect(screen.getByRole('alert').textContent?.trim()).toBe('Enter a date from 2026-12-01 to 2026-12-31.');
		expect(out('changes'), 'never reported').toBe('');
		await type(input, '2026-12-31');
		await leave(input);
		expect(out('value')).toBe('2026-12-31');
		expect(out('invalid')).toBe('false');
		// The bounds reach the picker too.
		expect(picker().min).toBe('2026-12-01');
		expect(picker().max).toBe('2026-12-31');
	});

	it('words a range with one bound', async () => {
		render(DateField, { props: { label: 'From', min: '2026-01-01' } });
		const input = screen.getByRole('textbox', { name: 'From' }) as HTMLInputElement;
		await type(input, '2025-12-31');
		await leave(input);
		expect(screen.getByRole('alert').textContent?.trim()).toBe('Enter a date on or after 2026-01-01.');
	});

	it('reports a value once the field settles on it: a date, or cleared, never text that is not one', async () => {
		render(Harness, { props: { initial: '2026-12-05' } });
		const input = field();
		// Typing is not settling.
		await type(input, '2026-12-1');
		await type(input, '2026-12-15');
		expect(out('changes')).toBe('');
		await leave(input);
		expect(out('changes')).toBe('2026-12-15');
		// Left again on the same date: nothing new.
		await leave(input);
		expect(out('changes')).toBe('2026-12-15');
		// Not a date: not reported.
		await type(input, '2026-12-');
		await leave(input);
		expect(out('changes')).toBe('2026-12-15');
		// Cleared: reported as ''.
		await type(input, '');
		await leave(input);
		expect(out('changes')).toBe('2026-12-15,');
	});

	it('opens the browser picker from the calendar button and writes the day chosen back', async () => {
		const showPicker = vi.fn();
		(HTMLInputElement.prototype as { showPicker?: () => void }).showPicker = showPicker;
		render(Harness, { props: { initial: '2026-12-05' } });
		const button = screen.getByRole('button', { name: 'Choose a date' });
		await fireEvent.click(button);
		expect(showPicker).toHaveBeenCalledOnce();
		expect(showPicker.mock.contexts[0]).toBe(picker());
		// The picker opens on the field's date.
		expect(picker().value).toBe('2026-12-05');

		await fireEvent.change(picker(), { target: { value: '2026-12-24' } });
		await tick();
		expect(field().value).toBe('2026-12-24');
		expect(out('value')).toBe('2026-12-24');
		expect(out('changes')).toBe('2026-12-24');
		expect(document.activeElement).toBe(field());
	});

	it('focuses and clicks the hidden picker where the browser has no showPicker', async () => {
		render(Harness, { props: { initial: '' } });
		const click = vi.spyOn(picker(), 'click');
		await fireEvent.click(screen.getByRole('button', { name: 'Choose a date' }));
		expect(click).toHaveBeenCalledOnce();
		expect(document.activeElement).toBe(picker());
	});

	it('falls back the same way where showPicker is refused', async () => {
		(HTMLInputElement.prototype as { showPicker?: () => void }).showPicker = () => {
			throw new DOMException('cross-origin', 'SecurityError');
		};
		render(Harness, { props: { initial: '' } });
		const click = vi.spyOn(picker(), 'click');
		await fireEvent.click(screen.getByRole('button', { name: 'Choose a date' }));
		expect(click).toHaveBeenCalledOnce();
	});

	it('shows a value the page sets', async () => {
		const { component } = render(Harness, { props: { initial: '2026-12-05' } });
		(component as unknown as { setDate: (value: string) => void }).setDate('2027-01-15');
		await tick();
		expect(field().value).toBe('2027-01-15');
		expect(out('changes'), 'a value the page sets is not reported back').toBe('');
	});

	it('posts its value with the form under its name, in the house shape', async () => {
		render(Harness, { props: { initial: '' } });
		await type(field(), '2026/7/4');
		const form = document.querySelector<HTMLFormElement>('[data-form]')!;
		expect(new FormData(form).get('due')).toBe('2026-07-04');
		// The text input and the picker post nothing of their own.
		expect([...new FormData(form).keys()]).toEqual(['due']);
	});

	it('takes its name from `label` when no label points at it', () => {
		render(DateField, { props: { label: 'Issued', value: '2026-12-05' } });
		const input = screen.getByRole('textbox', { name: 'Issued' }) as HTMLInputElement;
		expect(input.value).toBe('2026-12-05');
		expect(input.id).toMatch(/-date$/);
	});

	it('disables its button with the field', () => {
		render(DateField, { props: { label: 'Issued', disabled: true } });
		expect((screen.getByRole('button', { name: 'Choose a date' }) as HTMLButtonElement).disabled).toBe(true);
	});

	it('spans its container with `fill`, and keeps its own width without', () => {
		render(DateField, { props: { label: 'From', fill: true } });
		render(DateField, { props: { label: 'To' } });
		const [from, to] = [...document.querySelectorAll('[data-date-field]')];
		expect(from!.classList.contains('gawdux-date-field-fill')).toBe(true);
		expect(to!.classList.contains('gawdux-date-field-fill')).toBe(false);
	});
});
