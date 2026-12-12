/**
 * Centralized date formatting.
 *
 * Two kinds of value, and the whole file exists to keep them apart:
 *
 *   A **calendar date** is a day — a due date, an issue date, an expiry. It
 *   has no time and no zone. It arrives as `yyyy-mm-dd` and is rendered as
 *   the day it says, in every zone on earth.
 *
 *   An **instant** is a moment — a record, an audit entry. It arrives as
 *   an ISO-8601 timestamp and is rendered in a zone that is named: once for
 *   a surface whose times share its clock (zoneWords, the surface's note),
 *   or on the time itself by its abbreviation (zoneAbbreviation) when it is
 *   in another zone, when the surface's times straddle a change of offset
 *   (straddlesOffsetChange), and in a stamp that leaves the page.
 *
 * Rendering a calendar date as an instant is the defect this file prevents:
 * it invents a midnight nobody recorded, and then the zone conversion moves
 * the day (`2026-09-04` reading as "Sep 3, 2026, 08:00 PM" in Montreal).
 * Every formatter below detects a calendar date and renders it as a date, so
 * a caller that reaches for the wrong one still cannot produce a false time.
 */
/** Read a calendar-day value without interpreting an instant as a date. */
export declare function calendarDateOf(value: string | Date | null | undefined): string | null;
/**
 * The one renderer for a day: "Sep 4, 2026", the same dialect the surfaces
 * already speak, with no time and no zone arithmetic. The parts are read
 * back at UTC so the rendered day is always the day that was stored.
 */
export declare function formatCalendarDate(value: string | Date | null | undefined): string;
/** True when the runtime knows this IANA zone name. */
export declare function isValidTimeZone(timeZone: string): boolean;
/**
 * The calendar day it currently is, in a given zone: `yyyy-mm-dd`.
 *
 * "Today" is a calendar concept and cannot be resolved without a zone.
 * `new Date().toISOString().slice(0, 10)` answers with UTC's day, which for a
 * site four hours west is tomorrow for the last four hours of every day, so a
 * record stamped in the evening carries tomorrow's date and a due date of
 * today reads as already past.
 */
export declare function todayInZone(timeZone: string, now?: Date): string;
/** Format a date value as yyyy-mm-dd (ISO 8601). Returns '' for falsy/invalid input. */
export declare function formatDate(value: string | Date | null | undefined): string;
/**
 * Recency-first display ("just now", "3h ago", "yesterday", then a short
 * date) — the Documents list dialect, shared so every list surface says
 * recency the same way. Pair with formatAbsoluteDateTime in a `title` so the
 * exact timestamp is always one hover away. Past a week it says the day,
 * which is the day in `timeZone` when one is given (a surface's clock), else
 * the runtime's.
 */
export declare function formatRelativeDate(iso: string | null | undefined, nowMs?: number, opts?: {
    timeZone?: string;
}): string;
/** The full local timestamp — the hover companion of formatRelativeDate. */
export declare function formatAbsoluteDateTime(iso: string | null | undefined): string;
/**
 * One rendering for every audit / history timestamp: the viewer's local
 * date and time as ISO-style parts plus the short zone name, so a History
 * cell never mixes a UTC date with a local time (the pre-2026-09 defect) and
 * a reader always sees which zone a time is in. Storage stays UTC.
 */
export interface AuditDateTimeParts {
    /** yyyy-mm-dd in the display zone */
    date: string;
    /** HH:MM:SS, 24-hour, in the display zone */
    time: string;
    /** Short zone name as Intl renders it (EDT, EST, UTC, GMT+2) */
    zone: string;
}
export declare function formatAuditDateTime(iso: string | Date | null | undefined, opts?: {
    timeZone?: string;
}): AuditDateTimeParts;
/** `yyyy-mm-dd HH:MM:SS ZONE` — the single-line form of formatAuditDateTime. */
export declare function formatAuditDateTimeText(iso: string | Date | null | undefined, opts?: {
    timeZone?: string;
}): string;
/** A value that names an instant: an ISO-8601 string, a Date or epoch milliseconds. */
export type InstantInput = string | Date | number;
/** The span a surface shows (a report's window), for straddlesOffsetChange. */
export interface InstantRange {
    from: InstantInput;
    to: InstantInput;
}
/**
 * The moment a value names, or null: nothing, text that is not a time, and
 * a calendar date (a day names no moment) are null.
 */
export declare function instantOf(value: InstantInput | null | undefined): Date | null;
/**
 * Whether two zone names are one clock: America/Montreal is a link to
 * America/Toronto, so a Toronto time on a Montreal surface reads bare, while
 * America/New_York keeps the same hours today and is another zone.
 */
export declare function sameTimeZone(a: string, b: string): boolean;
/**
 * A zone in words, for a person: its generic name and its city, "Eastern
 * Time (Montreal)" for America/Montreal, "Central European Time (Paris)".
 * The city comes from the name given (Intl resolves Montreal to Toronto),
 * and is left out when the name already says it ("Moscow Standard Time").
 * UTC and its aliases read "UTC"; a zone Intl has no name for reads its
 * offset as UTC's ("UTC-05:00" for Etc/GMT+5); a name the runtime does not
 * know reads as given, and no name reads "". This is what a surface's clock
 * note says ("Times in Eastern Time (Montreal)", ClockNote).
 */
export declare function zoneWords(timeZone: string, opts?: {
    locale?: string;
    at?: InstantInput;
}): string;
/**
 * The words a clock note may say, longest first: what the note gives way
 * through when its place cannot hold its whole words (ClockNote shows the
 * longest that fits whole, and cuts the last one only when even it does
 * not fit).
 * 1. "Times in Eastern Time (Montreal)", or the host's `label`;
 * 2. the zone in words, "Eastern Time (Montreal)" (zoneWords);
 * 3. its generic name without its city, "Eastern Time";
 * 4. its short generic name as Intl gives it, "ET" ("Moscow Time" for
 *    Moscow, "France Time" for Paris). Where Intl gives none, the offset
 *    zoneWords falls back to ("UTC-05:00"), only for a zone that keeps one
 *    offset all year.
 * Never the zone's abbreviation of the moment (EST, EDT): on a surface
 * whose times straddle a change it is wrong for half of them, and so is an
 * offset of a zone that changes it. A form no shorter than the one before
 * it is left out, so UTC gives "Times in UTC" and "UTC", and a zone Intl
 * has no name for "Times in UTC-05:00" and "UTC-05:00".
 */
export declare function clockNoteForms(timeZone: string, opts?: {
    label?: string;
    locale?: string;
    at?: InstantInput;
}): string[];
/**
 * The zone's abbreviation at an instant: "EST" or "EDT" for Montreal either
 * side of a change, "GMT+1" where the runtime has no letters for it. It is
 * the zone the full stamp carries (formatAuditDateTimeText), so a time and
 * its title agree. A day, nonsense or an unknown zone give "".
 */
export declare function zoneAbbreviation(timeZone: string, at: InstantInput | null | undefined): string;
/**
 * Whether times shown on one surface straddle a change of the zone's offset
 * (daylight saving), so that bare they could read as one clock when they are
 * not: 2026-11-01 01:30 EDT and 01:30 EST are an hour apart. A surface whose
 * times straddle one gives every time its abbreviation.
 *
 * Give it the instants the surface shows (any that are not a moment, a day
 * included, are left out) and it answers whether they hold more than one
 * offset; or give it the range the surface shows (`{ from, to }`, a report's
 * window) and it answers whether the offset changes anywhere in it, a range
 * with the same offset at both ends and two changes inside it included. A
 * zone the runtime does not know never straddles.
 */
export declare function straddlesOffsetChange(timeZone: string, times: Iterable<InstantInput | null | undefined> | InstantRange): boolean;
/**
 * The shapes a time is shown in, on the stamp's 24-hour clock:
 * - `time`: "17:55", a time of day where the day goes without saying;
 * - `datetime`: "2026-11-03 17:55";
 * - `stamp`: "2026-11-03 17:55:07", to the second;
 * - `relative`: "3h ago", which names no zone (past a week, the day in the zone).
 */
export type InstantShape = "time" | "datetime" | "stamp" | "relative";
export interface InstantFormatOptions {
    /** The zone the time reads in; the runtime's when absent. */
    timeZone?: string;
    /** Its shape (InstantShape); `datetime` when absent. */
    shape?: InstantShape;
    /** Whether it carries its zone's abbreviation ("01:30 EST"); never for `relative`. */
    zoned?: boolean;
    /** The clock a `relative` time is read against, in epoch milliseconds. */
    now?: number;
}
/**
 * A time in one of its shapes, bare ("2026-11-01 01:30") or with its zone's
 * abbreviation ("2026-11-01 01:30 EST"). Bare is right only where the
 * surface names its clock once (ClockScope, ClockNote); Instant decides
 * which for a page. A calendar date reads as its day (yyyy-mm-dd) whatever
 * the zone, and nothing or nonsense reads "".
 */
export declare function formatInstant(value: InstantInput | null | undefined, opts?: InstantFormatOptions): string;
