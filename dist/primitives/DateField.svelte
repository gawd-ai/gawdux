<!--
	DateField: a calendar date as the house writes it, "YYYY-MM-DD", drawn as
	the house's input (`.form-input`) in light and dark. A browser's own date
	input draws the reader's locale (Chromium shows "mm/dd/yyyy" whatever the
	page's `lang`), while every date the house writes reads "2026-12-05", so
	this field is text that reads what a person types (date-field.ts):

	- `value` is "YYYY-MM-DD" or empty, and bindable. It follows the text as
	  it is typed: "2026-12-05", "2026-12-5", "2026/12/05", "2026.12.05" and
	  "20261205" all read as the same date, and text that is not one (or a
	  date outside `min` to `max`) leaves it empty, as a browser's date input
	  does. On leaving the field (or Enter) the text takes the value's own
	  shape, "2026-12-05".
	- `onchange` is a native change: it is called once the field settles on
	  a new value (left, Enter, or a day chosen in the picker), with the date,
	  or with '' when the text was cleared; never with text that is not a
	  date.
	- Text that is not a date, or a date outside `min` to `max`, once the
	  field is left, is marked invalid and says so under the field
	  (`invalidText`, `rangeText`); `invalid` is bindable, so a page can hold
	  its save.
	- The calendar button at the field's end ("Choose a date") opens the
	  browser's own picker to choose a day; the day chosen is written back in
	  the house's shape. A 44px target at or below the compact width; on a
	  touch pointer the field is 44px tall too.
	- It is labelled by the page's `<label for={id}>` (or `label`), with the
	  date's shape as its description.
	- `name` posts the value ("YYYY-MM-DD", or empty) with a form.
	- `fill` spans the container's width, as the `w-full` controls beside it
	  in a filter panel or a form grid do, the button still at its end.
-->
<script lang="ts">
	import { CalendarMonthOutline, ExclamationCircleOutline } from 'flowbite-svelte-icons';
	import { dateInRange, parseDate } from './date-field';

	let {
		value = $bindable(''),
		invalid = $bindable(false),
		id = undefined,
		name = undefined,
		label = undefined,
		required = false,
		disabled = false,
		min = undefined,
		max = undefined,
		placeholder = 'YYYY-MM-DD',
		invalidText = 'Enter a date as YYYY-MM-DD.',
		rangeText = undefined,
		pickerLabel = 'Choose a date',
		describedBy = undefined,
		className = '',
		inputClass = '',
		fill = false,
		onchange = undefined
	}: {
		/** "YYYY-MM-DD", or empty. */
		value?: string;
		/** The typed text is not a date, or not one in range (shown once the field is left). */
		invalid?: boolean;
		/** The input's id, for the page's `<label for>`; one is made when absent. */
		id?: string;
		/** Posts the value with a form. */
		name?: string;
		/** The field's name when no `<label for={id}>` names it. */
		label?: string;
		required?: boolean;
		disabled?: boolean;
		/** The first date allowed, "YYYY-MM-DD". */
		min?: string;
		/** The last date allowed, "YYYY-MM-DD". */
		max?: string;
		placeholder?: string;
		/** What text that is not a date says under the field. */
		invalidText?: string;
		/** What a date outside `min` to `max` says under the field; worded from them when absent. */
		rangeText?: string;
		/** The calendar button's name. */
		pickerLabel?: string;
		/** More descriptions of the field (a FormField's error). */
		describedBy?: string;
		/** Classes on the field's box (a width). */
		className?: string;
		/** Classes on the input. */
		inputClass?: string;
		/** Span the container's width (a filter panel, a form grid), the button at its end. */
		fill?: boolean;
		/** A value the field settled on (left, Enter, chosen in the picker, or cleared). */
		onchange?: (value: string) => void;
	} = $props();

	const uid = $props.id();
	const inputId = $derived(id ?? `${uid}-date`);
	const formatId = $derived(`${inputId}-format`);
	const errorId = $derived(`${inputId}-error`);

	const low = $derived(parseDate(min) || '');
	const high = $derived(parseDate(max) || '');

	/** What the input shows; the value follows it. */
	// svelte-ignore state_referenced_locally -- the opening text is the opening value; the effect below follows later changes
	let text = $state(parseDate(value) ?? value ?? '');
	/** The value the text last set, so a value the page sets is told apart. */
	// svelte-ignore state_referenced_locally -- as above
	let held = value;
	/** The value `onchange` last reported (or the page last set). */
	// svelte-ignore state_referenced_locally -- as above
	let reported = value ?? '';
	let left = $state(false);
	let inputEl: HTMLInputElement | null = $state(null);
	let pickerEl: HTMLInputElement | null = $state(null);

	// A value the page sets (a reset, another row's) becomes the text.
	$effect(() => {
		const next = value ?? '';
		if (next === held) return;
		held = next;
		reported = next;
		text = parseDate(next) ?? next;
		left = false;
	});

	const reading = $derived(parseDate(text));
	const outOfRange = $derived(Boolean(reading) && !dateInRange(reading as string, low, high));
	const shown = $derived(left && (reading === null || outOfRange));
	const message = $derived(
		reading === null
			? invalidText
			: (rangeText ??
					(low && high
						? `Enter a date from ${low} to ${high}.`
						: low
							? `Enter a date on or after ${low}.`
							: `Enter a date on or before ${high}.`))
	);
	$effect(() => {
		invalid = shown;
	});

	/** The value text reads as: the date when it is one in range, else empty. */
	function valueOf(next: string): string {
		const parsed = parseDate(next);
		return parsed && dateInRange(parsed, low, high) ? parsed : '';
	}

	function hold(next: string) {
		if (next === value) return;
		held = next;
		value = next;
	}

	/** The field settles: its text takes the value's shape, and a new value is reported. */
	function settle() {
		left = true;
		const parsed = parseDate(text);
		if (parsed !== null) text = parsed;
		const next = valueOf(text);
		hold(next);
		const isDate = next !== '';
		const cleared = parsed === '';
		if ((isDate || cleared) && next !== reported) {
			reported = next;
			onchange?.(next);
		}
	}

	function oninput(event: Event) {
		text = (event.currentTarget as HTMLInputElement).value;
		hold(valueOf(text));
	}

	function onkeydown(event: KeyboardEvent) {
		if (disabled || event.isComposing) return;
		if (event.key === 'Enter') settle();
	}

	function openPicker() {
		const picker = pickerEl;
		if (!picker || disabled) return;
		picker.value = valueOf(text);
		if (typeof picker.showPicker === 'function') {
			try {
				picker.showPicker();
				return;
			} catch {
				// Not allowed here (a cross-origin frame); fall through.
			}
		}
		picker.focus({ preventScroll: true });
		picker.click();
	}

	function onpick(event: Event) {
		const picked = parseDate((event.currentTarget as HTMLInputElement).value);
		if (!picked) return;
		text = picked;
		settle();
		inputEl?.focus({ preventScroll: true });
	}

	const descriptions = $derived(
		[formatId, shown ? errorId : null, describedBy].filter(Boolean).join(' ')
	);
</script>

<div class="gawdux-date-field {className}" class:gawdux-date-field-fill={fill} data-date-field>
	<div class="gawdux-date-field-box">
		<input
			bind:this={inputEl}
			id={inputId}
			type="text"
			inputmode="text"
			autocomplete="off"
			spellcheck="false"
			maxlength="12"
			aria-label={label}
			aria-describedby={descriptions}
			aria-invalid={shown || undefined}
			aria-required={required || undefined}
			{required}
			{disabled}
			{placeholder}
			value={text}
			class="form-input gawdux-date-field-input {inputClass}"
			{oninput}
			onblur={settle}
			{onkeydown}
		/>
		<button
			type="button"
			class="gawdux-date-field-button"
			aria-label={pickerLabel}
			title={pickerLabel}
			{disabled}
			onclick={openPicker}
		>
			<CalendarMonthOutline class="gawdux-date-field-icon" aria-hidden="true" />
		</button>
		<input
			bind:this={pickerEl}
			type="date"
			class="gawdux-date-field-picker"
			tabindex="-1"
			aria-hidden="true"
			min={low || undefined}
			max={high || undefined}
			{disabled}
			onchange={onpick}
		/>
	</div>
	<span id={formatId} class="sr-only">Year, month and day, for example 2026-12-05</span>
	{#if name}
		<input type="hidden" {name} {value} />
	{/if}
	{#if shown}
		<div id={errorId} class="gawdux-date-field-error" role="alert">
			<ExclamationCircleOutline class="gawdux-date-field-error-icon" aria-hidden="true" />
			<span>{message}</span>
		</div>
	{/if}
</div>
