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
/** The value `text` reads as: "YYYY-MM-DD", '' for no text, null for text that is not a date. */
export declare function parseDate(text: string | null | undefined): DateValue | null;
/**
 * Whether a date lies between `min` and `max`, both included; a bound that
 * is empty or not a date bounds nothing. ISO dates order as text.
 */
export declare function dateInRange(value: DateValue, min?: string | null, max?: string | null): boolean;
