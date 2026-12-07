import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import TimeField from '../src/lib/primitives/TimeField.svelte';
import Harness from './fixtures/TimeFieldHarness.svelte';

afterEach(() => cleanup());

function field() {
	return screen.getByRole('spinbutton', { name: 'Opens' }) as HTMLInputElement;
}
const out = (what: string) => document.querySelector(`[data-${what}]`)!.textContent;

async function type(input: HTMLInputElement, text: string) {
	await fireEvent.input(input, { target: { value: text } });
	await tick();
}

describe('TimeField', () => {
	it('shows its value on the 24-hour clock, labelled by the page', () => {
		render(Harness, { props: { initial: '20:00' } });
		const input = field();
		expect(input.value).toBe('20:00');
		expect(input.type).toBe('text');
		expect(input.getAttribute('aria-valuenow')).toBe('1200');
		expect(input.getAttribute('aria-valuetext')).toBe('20:00');
		const description = document.getElementById(input.getAttribute('aria-describedby')!.split(' ')[0]!)!;
		expect(description.textContent).toBe('24-hour clock, for example 18:30');
		expect(input.getAttribute('placeholder')).toBe('HH:MM');
	});

	it('takes the value as it is typed, in any of the shapes a person types', async () => {
		render(Harness, { props: { initial: '' } });
		const input = field();
		for (const [text, value] of [
			['0600', '06:00'],
			['6:00', '06:00'],
			['18:30', '18:30'],
			['630', '06:30'],
			['18', '18:00']
		] as const) {
			await type(input, text);
			expect(out('value'), text).toBe(value);
			expect(input.value, 'the text stays as typed while the field is used').toBe(text);
		}
		await fireEvent.blur(input);
		await tick();
		expect(input.value, 'left, the text takes the value').toBe('18:00');
	});

	it('leaves the value empty for text that is not a time, and says so once the field is left', async () => {
		render(Harness, { props: { initial: '06:00' } });
		const input = field();
		await type(input, '6:');
		expect(out('value')).toBe('');
		// Not yet left: no message while typing.
		expect(input.getAttribute('aria-invalid')).toBeNull();
		expect(screen.queryByRole('alert')).toBeNull();
		await type(input, '25:00');
		await fireEvent.blur(input);
		await tick();
		expect(out('value')).toBe('');
		expect(out('invalid')).toBe('true');
		expect(input.getAttribute('aria-invalid')).toBe('true');
		const alert = screen.getByRole('alert');
		expect(alert.textContent?.trim()).toBe('Enter a time from 00:00 to 23:59.');
		expect(input.getAttribute('aria-describedby')!.split(' ')).toContain(alert.id);
		// Put right, the message goes at once.
		await type(input, '21:00');
		expect(out('value')).toBe('21:00');
		expect(out('invalid')).toBe('false');
		expect(screen.queryByRole('alert')).toBeNull();
	});

	it('is empty, not invalid, with no text', async () => {
		render(Harness, { props: { initial: '06:00' } });
		const input = field();
		await type(input, '');
		await fireEvent.blur(input);
		await tick();
		expect(out('value')).toBe('');
		expect(out('invalid')).toBe('false');
	});

	it('steps the hour or the minutes the caret is in with the arrow keys, around the day', async () => {
		render(Harness, { props: { initial: '23:59', minuteStep: 1 } });
		const input = field();
		input.focus();
		input.setSelectionRange(4, 4);
		await fireEvent.keyDown(input, { key: 'ArrowUp' });
		await tick();
		expect(out('value')).toBe('00:00');
		expect(input.value).toBe('00:00');
		input.setSelectionRange(1, 1);
		await fireEvent.keyDown(input, { key: 'ArrowDown' });
		await tick();
		expect(out('value')).toBe('23:00');
		await fireEvent.keyDown(input, { key: 'PageUp' });
		await tick();
		expect(out('value')).toBe('00:00');
		expect(out('changes')).toBe('00:00,23:00,00:00');
	});

	it('steps the minutes by its step', async () => {
		render(Harness, { props: { initial: '09:07', minuteStep: 15 } });
		const input = field();
		input.setSelectionRange(5, 5);
		await fireEvent.keyDown(input, { key: 'ArrowUp' });
		await tick();
		expect(out('value')).toBe('09:15');
		await fireEvent.keyDown(input, { key: 'ArrowUp' });
		await tick();
		expect(out('value')).toBe('09:30');
	});

	it('starts an empty field at 00:00 on an arrow key', async () => {
		render(Harness, { props: { initial: '' } });
		const input = field();
		await fireEvent.keyDown(input, { key: 'ArrowDown' });
		await tick();
		expect(out('value')).toBe('00:00');
	});

	it('shows a value the page sets', async () => {
		const { component } = render(Harness, { props: { initial: '06:00' } });
		(component as unknown as { setTime: (value: string) => void }).setTime('07:45');
		await tick();
		expect(field().value).toBe('07:45');
	});

	it('posts its value with the form under its name', async () => {
		render(Harness, { props: { initial: '' } });
		await type(field(), '930');
		const form = document.querySelector<HTMLFormElement>('[data-form]')!;
		expect(new FormData(form).get('opens')).toBe('09:30');
	});

	it('takes its name from `label` when no label points at it', () => {
		render(TimeField, { props: { label: 'Departure time', value: '07:15' } });
		const input = screen.getByRole('spinbutton', { name: 'Departure time' }) as HTMLInputElement;
		expect(input.value).toBe('07:15');
		expect(input.id).toMatch(/-time$/);
	});
});
