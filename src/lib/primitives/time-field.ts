/**
 * A time of day on the 24-hour clock, as TimeField reads and writes it: a
 * value is "HH:MM" (00:00 to 23:59) or empty. A browser's own time input
 * cannot be held to 24 hours (Chromium draws the reader's locale, "06:00
 * AM", whatever the page's `lang`), so the house field is a text field that
 * reads what a person types.
 *
 * What it reads: hours alone ("6", "18"), hours and minutes run together
 * ("600", "0600", "1830") or with a separator (":", ".", "h" or a space:
 * "6:00", "18.30", "6h30"), spaces around it ignored. Anything else, and an
 * hour past 23 or a minute past 59, is not a time.
 */

/** A value TimeField holds: "HH:MM", or empty. */
export type TimeValue = string;

const SHAPE = /^(\d{1,2})(?:\s*[:.hH]\s*|\s+)?(\d{2})?$/;

function pad(n: number): string {
	return n < 10 ? `0${n}` : String(n);
}

/** The value `text` reads as: "HH:MM", '' for no text, null for text that is not a time. */
export function parseTime(text: string | null | undefined): TimeValue | null {
	const trimmed = (text ?? '').trim();
	if (trimmed === '') return '';
	const match = SHAPE.exec(trimmed);
	if (!match) return null;
	const [, hours, minutes] = match;
	// "18:" or "6." is not yet a time: a separator asks for its minutes.
	if (minutes === undefined && /[:.hH\s]$/.test(trimmed)) return null;
	const h = Number(hours);
	const m = minutes === undefined ? 0 : Number(minutes);
	if (h > 23 || m > 59) return null;
	return `${pad(h)}:${pad(m)}`;
}

/** Minutes since midnight of a value, null for an empty value or one that is not a time. */
export function timeMinutes(value: TimeValue | null | undefined): number | null {
	const parsed = parseTime(value);
	if (!parsed) return null;
	const [h, m] = parsed.split(':').map(Number) as [number, number];
	return h * 60 + m;
}

/** The value `minutes` after midnight names, wrapped around the day. */
export function timeOfMinutes(minutes: number): TimeValue {
	const day = 24 * 60;
	const within = ((Math.round(minutes) % day) + day) % day;
	return `${pad(Math.floor(within / 60))}:${pad(within % 60)}`;
}

/**
 * The value one step from `value`: an hour (`part: 'hour'`) or `minuteStep`
 * minutes (`part: 'minute'`), `delta` steps up or down, wrapping around the
 * day. A step in minutes lands on the step's grid (09:07 up by 15 is 09:15).
 * With no value, the first step lands on 00:00.
 */
export function stepTime(
	value: TimeValue | null | undefined,
	part: 'hour' | 'minute',
	delta: number,
	minuteStep = 1
): TimeValue {
	const minutes = timeMinutes(value);
	if (minutes === null) return '00:00';
	if (part === 'hour') return timeOfMinutes(minutes + delta * 60);
	const step = Math.max(1, Math.round(minuteStep));
	const onGrid = minutes % step === 0;
	if (onGrid) return timeOfMinutes(minutes + delta * step);
	const below = minutes - (minutes % step);
	return timeOfMinutes(delta > 0 ? below + (delta - 1) * step + step : below + (delta + 1) * step);
}
