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
/** The value `text` reads as: "HH:MM", '' for no text, null for text that is not a time. */
export declare function parseTime(text: string | null | undefined): TimeValue | null;
/** Minutes since midnight of a value, null for an empty value or one that is not a time. */
export declare function timeMinutes(value: TimeValue | null | undefined): number | null;
/** The value `minutes` after midnight names, wrapped around the day. */
export declare function timeOfMinutes(minutes: number): TimeValue;
/**
 * The value one step from `value`: an hour (`part: 'hour'`) or `minuteStep`
 * minutes (`part: 'minute'`), `delta` steps up or down, wrapping around the
 * day. A step in minutes lands on the step's grid (09:07 up by 15 is 09:15).
 * With no value, the first step lands on 00:00.
 */
export declare function stepTime(value: TimeValue | null | undefined, part: 'hour' | 'minute', delta: number, minuteStep?: number): TimeValue;
