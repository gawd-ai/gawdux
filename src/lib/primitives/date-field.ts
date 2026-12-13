/**
 * A calendar date, as DateField reads and writes it: a value is
 * "YYYY-MM-DD" (ISO 8601, the shape the house writes every date in) or
 * empty. A browser's own date input draws the reader's locale (Chromium
 * shows "mm/dd/yyyy" whatever the page's `lang`), so the house field is a
 * text field that reads what a person types.
 *
 * What it reads: the year, the month and the day in that order, with "-",
 * "/" or "." between them ("2026-12-05", "2026-12-5", "2026/12/05",
 * "2026.12.05"; one separator throughout), or run together as eight digits
 * ("20261205"), spaces around them ignored. The year is four digits, 1000
 * to 9999, and the day must be one the month has (2026-02-30 is not a
 * date). A date written day or month first ("12/05/2026") is not read:
 * whether it is the 12th of May or the 5th of December depends on who wrote
 * it, and a field that guessed would store the wrong day without a word.
 */

/** A value DateField holds: "YYYY-MM-DD", or empty. */
export type DateValue = string;

const SEPARATED = /^(\d{4})([-/.])(\d{1,2})\2(\d{1,2})$/;
const RUN = /^(\d{4})(\d{2})(\d{2})$/;

function pad(n: number): string {
	return n < 10 ? `0${n}` : String(n);
}

function daysInMonth(year: number, month: number): number {
	return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** The value `text` reads as: "YYYY-MM-DD", '' for no text, null for text that is not a date. */
export function parseDate(text: string | null | undefined): DateValue | null {
	const trimmed = (text ?? '').trim();
	if (trimmed === '') return '';
	const separated = SEPARATED.exec(trimmed);
	const run = separated ? null : RUN.exec(trimmed);
	const parts = separated ? [separated[1], separated[3], separated[4]] : run ? [run[1], run[2], run[3]] : null;
	if (!parts) return null;
	const [year, month, day] = parts.map(Number) as [number, number, number];
	if (year < 1000 || year > 9999) return null;
	if (month < 1 || month > 12) return null;
	if (day < 1 || day > daysInMonth(year, month)) return null;
	return `${year}-${pad(month)}-${pad(day)}`;
}

/**
 * Whether a date lies between `min` and `max`, both included; a bound that
 * is empty or not a date bounds nothing. ISO dates order as text.
 */
export function dateInRange(
	value: DateValue,
	min?: string | null,
	max?: string | null
): boolean {
	const low = parseDate(min);
	const high = parseDate(max);
	if (low && value < low) return false;
	if (high && value > high) return false;
	return true;
}
