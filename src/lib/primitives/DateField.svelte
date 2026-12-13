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
	  does. On leaving the field (or Enter) typed text takes the value's own
	  shape, "2026-12-05". Leaving a field the person did not type in changes
	  nothing.
	- A value the page sets becomes the text: a date in another shape the
	  field reads ("2026-12-5") is written back as "2026-12-05", once, with no
	  `onchange`; text that is not a date is kept, shown invalid at once, and
	  posts nothing. Writing the value the field already holds is no change
	  Svelte passes on, so a page clears text that is not a date with
	  `reset()` (bind:this); a form's reset brings back the opening value.
	- `onchange` is a native change: it is called once the field settles on
	  a new value (left, Enter, or a day chosen or cleared in the picker),
	  with the date, or with '' when the text was cleared; never with text
	  that is not a date.
	- Text that is not a date, or a date outside `min` to `max`, is marked
	  invalid once the field is left (not while it is typed) and says so
	  under the field (`invalidText`, `rangeText`); `invalid` is bindable, so
	  a page can hold its save. The input also fails the form's own check
	  with the same words, so a form will not submit it, `required` or not.
	- The calendar button at the field's end ("Choose a date") opens the
	  browser's own picker to choose a day; the day chosen is written back in
	  the house's shape. The picker belongs to no form: it is neither posted
	  nor checked. Where the browser cannot open it, the button puts the
	  focus in the field to type the date. A 44px target at or below the
	  compact width; on a touch pointer the field is 44px tall too.
	- It is labelled by the page's `<label for={id}>` (or `label`), with the
	  date's shape as its description.
	- `name` posts the value ("YYYY-MM-DD", or empty) with a form; a disabled
	  field posts nothing, as a disabled input does.
	- `fill` spans the container's width, as the `w-full` controls beside it
	  in a filter panel or a form grid do, the button still at its end.
-->
<script lang="ts">
	import { untrack } from 'svelte';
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
	/** An id no form has: the picker's `form`, so it belongs to none. */
	const noForm = `${uid}-no-form`;

	const low = $derived(parseDate(min) || '');
	const high = $derived(parseDate(max) || '');

	/** The value text reads as: the date when it is one in range, else empty. */
	function valueOf(next: string): string {
		const parsed = parseDate(next);
		return parsed && dateInRange(parsed, low, high) ? parsed : '';
	}

	/** Whether text is no date, or a date in range. */
	function readable(next: string): boolean {
		const parsed = parseDate(next);
		return parsed === '' || (parsed !== null && dateInRange(parsed, low, high));
	}

	// svelte-ignore state_referenced_locally -- the opening value; adopt() below takes later ones
	const opening = value ?? '';
	/** What the input shows; the value follows it as it is typed. */
	let text = $state(parseDate(opening) ?? opening);
	/** The value the field last held (set or adopted), so a value the page sets is told apart. */
	let held: string | null = null;
	/** The value `onchange` last reported (or the page last set). */
	let reported = '';
	/** The person typed since the field last settled or took a value from the page. */
	let edited = false;
	/** Its message shows: set when the field settles, cleared while it is typed. */
	// svelte-ignore state_referenced_locally -- a starting value that is not a date shows invalid at once
	let left = $state(text.trim() !== '' && !readable(text));
	let inputEl: HTMLInputElement | null = $state(null);
	let pickerEl: HTMLInputElement | null = $state(null);

	/**
	 * The field takes a value from the page: its text, a date in another shape
	 * written back in the house's, text that is not a date kept and shown
	 * invalid. No `onchange`.
	 */
	function adopt(next: string) {
		const parsed = parseDate(next);
		const shownText = parsed ?? next;
		const kept = parsed ?? next;
		text = shownText;
		edited = false;
		left = shownText.trim() !== '' && !readable(shownText);
		held = kept;
		reported = kept;
		if (value !== kept) value = kept;
		// The input shows the text even where it already held it.
		if (inputEl && inputEl.value !== shownText) inputEl.value = shownText;
	}

	/** Takes `next` (empty by default) as the page's value, whatever the field shows. */
	export function reset(next = '') {
		adopt(next);
	}

	// A value the page sets (another row's, a new record) becomes the text.
	$effect(() => {
		const next = value ?? '';
		if (next === held) return;
		untrack(() => adopt(next));
	});

	// A form's reset brings back the opening value.
	$effect(() => {
		const form = inputEl?.form;
		if (!form) return;
		// The browser resets the input's text after this event; the field
		// takes its opening value once it has.
		const onreset = () => queueMicrotask(() => adopt(opening));
		form.addEventListener('reset', onreset);
		return () => form.removeEventListener('reset', onreset);
	});

	const reading = $derived(parseDate(text));
	const outOfRange = $derived(Boolean(reading) && !dateInRange(reading as string, low, high));
	const bad = $derived(text.trim() !== '' && (reading === null || outOfRange));
	const shown = $derived(left && bad);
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
	// Text that is not a date in range fails the form's own check, in the
	// field's words, so a form does not submit it (an empty value posted).
	$effect(() => {
		inputEl?.setCustomValidity(bad ? message : '');
	});

	/** What the form posts: the value when it reads as a date, else nothing. */
	const posted = $derived(parseDate(value) ?? '');

	function hold(next: string) {
		if (next === value) return;
		held = next;
		value = next;
	}

	/**
	 * The field settles (left, Enter): typed text takes the value's shape, and
	 * a new value is reported. A field the person did not type in keeps its
	 * value as it is.
	 */
	function settle() {
		left = true;
		if (!edited) return;
		edited = false;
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
		edited = true;
		// The message waits for the field to settle again.
		left = false;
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
		// No picker to open: the date is typed. The focus never goes to the
		// picker, which nothing draws and assistive technology does not see.
		inputEl?.focus({ preventScroll: true });
	}

	function onpick(event: Event) {
		const picker = event.currentTarget as HTMLInputElement;
		const picked = parseDate(picker.value);
		if (picked === null) return;
		// A day chosen, or '' when the picker was cleared.
		text = picked;
		edited = true;
		settle();
		picker.value = '';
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
		<!-- The browser's picker: in no form (its `form` names none), so it is
		     neither posted nor checked when the form is. -->
		<input
			bind:this={pickerEl}
			type="date"
			class="gawdux-date-field-picker"
			form={noForm}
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
		<input type="hidden" {name} value={posted} {disabled} />
	{/if}
	{#if shown}
		<div id={errorId} class="gawdux-date-field-error" role="alert">
			<ExclamationCircleOutline class="gawdux-date-field-error-icon" aria-hidden="true" />
			<span>{message}</span>
		</div>
	{/if}
</div>
