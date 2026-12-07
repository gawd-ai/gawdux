<!--
	TimeField: a time of day on the 24-hour clock, drawn as the house's input
	(`.form-input`) in light and dark. A browser's own time input cannot be
	held to 24 hours (Chromium draws the reader's locale, "06:00 AM", while
	the page reads "06:00 to 20:00"), so this field is text that reads what a
	person types (time-field.ts):

	- `value` is "HH:MM" (00:00 to 23:59) or empty, and bindable. It follows
	  the text as it is typed: "0600", "600", "6", "6:00", "6.00" and "18:30"
	  all read as times, and text that is not one leaves it empty, as a
	  browser's time input does. On leaving the field (or Enter) the text
	  takes the value's own shape, "06:00".
	- The arrow keys step the part the caret is in, the hour by one or the
	  minutes by `minuteStep`, wrapping around the day; Page Up and Page
	  Down step the hour.
	- Text that is not a time, once the field is left, is marked invalid and
	  says so under the field (`invalidText`); `invalid` is bindable, so a
	  page can hold its save.
	- On a touch pointer the field is a 44px target.
	- It is a spin button to assistive technology, its value the time, and
	  is labelled by the page's `<label for={id}>` (or `label`), with the
	  24-hour shape as its description.
	- `name` posts the value ("HH:MM", or empty) with a form.
-->
<script lang="ts">
	import { ExclamationCircleOutline } from 'flowbite-svelte-icons';
	import { parseTime, stepTime, timeMinutes } from './time-field';

	let {
		value = $bindable(''),
		invalid = $bindable(false),
		id = undefined,
		name = undefined,
		label = undefined,
		required = false,
		disabled = false,
		minuteStep = 1,
		placeholder = 'HH:MM',
		invalidText = 'Enter a time from 00:00 to 23:59.',
		describedBy = undefined,
		className = '',
		inputClass = '',
		onchange = undefined
	}: {
		/** "HH:MM", or empty. */
		value?: string;
		/** The typed text is not a time (shown once the field is left). */
		invalid?: boolean;
		/** The input's id, for the page's `<label for>`; one is made when absent. */
		id?: string;
		/** Posts the value with a form. */
		name?: string;
		/** The field's name when no `<label for={id}>` names it. */
		label?: string;
		required?: boolean;
		disabled?: boolean;
		/** How far an arrow key moves the minutes. */
		minuteStep?: number;
		placeholder?: string;
		/** What an invalid time says under the field. */
		invalidText?: string;
		/** More descriptions of the field (a FormField's error). */
		describedBy?: string;
		/** Classes on the field's box (a width). */
		className?: string;
		/** Classes on the input. */
		inputClass?: string;
		/** A value the field settled on (typed, stepped or cleared). */
		onchange?: (value: string) => void;
	} = $props();

	const uid = $props.id();
	const inputId = $derived(id ?? `${uid}-time`);
	const formatId = $derived(`${inputId}-format`);
	const errorId = $derived(`${inputId}-error`);

	/** What the input shows; the value follows it. */
	// svelte-ignore state_referenced_locally -- the opening text is the opening value; the effect below follows later changes
	let text = $state(parseTime(value) ?? value ?? '');
	/** The value the text last set, so a value the page sets is told apart. */
	// svelte-ignore state_referenced_locally -- as above
	let held = value;
	let left = $state(false);

	// A value the page sets (a reset, another row's) becomes the text.
	$effect(() => {
		const next = value ?? '';
		if (next === held) return;
		held = next;
		text = parseTime(next) ?? next;
		left = false;
	});

	const reading = $derived(parseTime(text));
	const shown = $derived(left && reading === null);
	$effect(() => {
		invalid = shown;
	});

	function settle(next: string) {
		if (next === value) return;
		held = next;
		value = next;
		onchange?.(next);
	}

	function oninput(event: Event) {
		text = (event.currentTarget as HTMLInputElement).value;
		settle(parseTime(text) ?? '');
	}

	function tidy() {
		const parsed = parseTime(text);
		if (parsed !== null) text = parsed;
	}

	function onblur() {
		left = true;
		tidy();
	}

	function onkeydown(event: KeyboardEvent) {
		if (disabled || event.isComposing) return;
		if (event.key === 'Enter') {
			left = true;
			tidy();
			return;
		}
		const keys: Record<string, ['hour' | 'minute' | null, number]> = {
			ArrowUp: [null, 1],
			ArrowDown: [null, -1],
			PageUp: ['hour', 1],
			PageDown: ['hour', -1]
		};
		const step = keys[event.key];
		if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
		event.preventDefault();
		const input = event.currentTarget as HTMLInputElement;
		// The part the caret is in: the hour up to the separator (or up to
		// the last two digits of a run), the minutes after it.
		const caret = input.selectionStart ?? text.length;
		const separator = text.search(/[:.hH\s]/);
		const hourEnd = separator >= 0 ? separator : Math.max(0, text.trim().length - 2);
		const part = step[0] ?? (text.trim() === '' || caret <= hourEnd ? 'hour' : 'minute');
		const next = stepTime(reading || value, part, step[1], minuteStep);
		text = next;
		left = false;
		settle(next);
		// Keep the part selected, so the next press steps it again.
		const [start, end] = part === 'hour' ? [0, 2] : [3, 5];
		queueMicrotask(() => input.setSelectionRange(start, end));
	}

	const minutes = $derived(timeMinutes(value));
	const descriptions = $derived(
		[formatId, shown ? errorId : null, describedBy].filter(Boolean).join(' ')
	);
</script>

<div class="gawdux-time-field {className}" data-time-field>
	<input
		id={inputId}
		type="text"
		inputmode="numeric"
		autocomplete="off"
		spellcheck="false"
		maxlength="8"
		role="spinbutton"
		aria-valuemin={0}
		aria-valuemax={1439}
		aria-valuenow={minutes ?? undefined}
		aria-valuetext={minutes === null ? undefined : value}
		aria-label={label}
		aria-describedby={descriptions}
		aria-invalid={shown || undefined}
		aria-required={required || undefined}
		{required}
		{disabled}
		{placeholder}
		value={text}
		class="form-input gawdux-time-field-input {inputClass}"
		{oninput}
		{onblur}
		{onkeydown}
	/>
	<span id={formatId} class="sr-only">24-hour clock, for example 18:30</span>
	{#if name}
		<input type="hidden" {name} {value} />
	{/if}
	{#if shown}
		<div id={errorId} class="gawdux-time-field-error" role="alert">
			<ExclamationCircleOutline class="gawdux-time-field-error-icon" aria-hidden="true" />
			<span>{invalidText}</span>
		</div>
	{/if}
</div>
