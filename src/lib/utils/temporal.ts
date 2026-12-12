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

/** `yyyy-mm-dd` — a calendar date on the wire. */
const CALENDAR_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Read a calendar-day value without interpreting an instant as a date. */
export function calendarDateOf(
  value: string | Date | null | undefined,
): string | null {
  return typeof value === "string" && CALENDAR_DATE_RE.test(value)
    ? value
    : null;
}

const CALENDAR_DATE_FORMATTER = new Intl.DateTimeFormat(undefined, {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

/**
 * The one renderer for a day: "Sep 4, 2026", the same dialect the surfaces
 * already speak, with no time and no zone arithmetic. The parts are read
 * back at UTC so the rendered day is always the day that was stored.
 */
export function formatCalendarDate(
  value: string | Date | null | undefined,
): string {
  const day = calendarDateOf(value);
  if (!day) return "";
  try {
    return CALENDAR_DATE_FORMATTER.format(new Date(`${day}T00:00:00Z`));
  } catch {
    return day;
  }
}

const DAY_FORMATTERS = new Map<string, Intl.DateTimeFormat>();

function dayFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = DAY_FORMATTERS.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-CA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone,
    });
    DAY_FORMATTERS.set(timeZone, formatter);
  }
  return formatter;
}

/** True when the runtime knows this IANA zone name. */
export function isValidTimeZone(timeZone: string): boolean {
  if (!timeZone) return false;
  try {
    dayFormatter(timeZone);
    return true;
  } catch {
    return false;
  }
}

/**
 * The calendar day it currently is, in a given zone: `yyyy-mm-dd`.
 *
 * "Today" is a calendar concept and cannot be resolved without a zone.
 * `new Date().toISOString().slice(0, 10)` answers with UTC's day, which for a
 * site four hours west is tomorrow for the last four hours of every day, so a
 * record stamped in the evening carries tomorrow's date and a due date of
 * today reads as already past.
 */
export function todayInZone(timeZone: string, now: Date = new Date()): string {
  const parts = dayFormatter(timeZone).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Format a date value as yyyy-mm-dd (ISO 8601). Returns '' for falsy/invalid input. */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "";
  // A day stays the day it is: no Date is built from it, so no zone can move it.
  const day = calendarDateOf(value);
  if (day) return day;
  const d = value instanceof Date ? value : new Date(value);
  if (isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

// Constructing locale formatters is material in dense lists. These preserve
// the default-locale output of the corresponding Date locale methods while
// sharing the formatter setup across every rendered row.
const SHORT_MONTH_DAY_FORMATTER = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
});
const ABSOLUTE_DATE_TIME_FORMATTER = new Intl.DateTimeFormat(undefined, {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
});

const SHORT_MONTH_DAY_IN_ZONE = new Map<string, Intl.DateTimeFormat>();

function shortMonthDay(timeZone: string | undefined): Intl.DateTimeFormat {
  if (!timeZone) return SHORT_MONTH_DAY_FORMATTER;
  let formatter = SHORT_MONTH_DAY_IN_ZONE.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      timeZone,
    });
    SHORT_MONTH_DAY_IN_ZONE.set(timeZone, formatter);
  }
  return formatter;
}

/**
 * Recency-first display ("just now", "3h ago", "yesterday", then a short
 * date) — the Documents list dialect, shared so every list surface says
 * recency the same way. Pair with formatAbsoluteDateTime in a `title` so the
 * exact timestamp is always one hover away. Past a week it says the day,
 * which is the day in `timeZone` when one is given (a surface's clock), else
 * the runtime's.
 */
export function formatRelativeDate(
  iso: string | null | undefined,
  nowMs: number = Date.now(),
  opts: { timeZone?: string } = {},
): string {
  if (!iso) return "";
  // A calendar date carries no moment, so "3h ago" would be invented. Say the day.
  if (calendarDateOf(iso)) return formatCalendarDate(iso);
  const date = new Date(iso);
  const then = date.getTime();
  if (Number.isNaN(then)) return "";
  const diffMin = Math.floor((nowMs - then) / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return "yesterday";
  if (diffDay < 7) return `${diffDay}d ago`;
  try {
    return shortMonthDay(opts.timeZone).format(date);
  } catch {
    return iso;
  }
}

/** The full local timestamp — the hover companion of formatRelativeDate. */
export function formatAbsoluteDateTime(iso: string | null | undefined): string {
  if (!iso) return "";
  if (calendarDateOf(iso)) return formatCalendarDate(iso);
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return date.toLocaleString();
  try {
    return ABSOLUTE_DATE_TIME_FORMATTER.format(date);
  } catch {
    return iso;
  }
}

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

const AUDIT_FORMATTERS = new Map<string, Intl.DateTimeFormat>();

function auditFormatter(timeZone: string | undefined): Intl.DateTimeFormat {
  const key = timeZone ?? "";
  let formatter = AUDIT_FORMATTERS.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-CA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
      timeZoneName: "short",
      ...(timeZone ? { timeZone } : {}),
    });
    AUDIT_FORMATTERS.set(key, formatter);
  }
  return formatter;
}

export function formatAuditDateTime(
  iso: string | Date | null | undefined,
  opts: { timeZone?: string } = {},
): AuditDateTimeParts {
  const empty: AuditDateTimeParts = { date: "", time: "", zone: "" };
  if (!iso) return empty;
  // A calendar date has no time and belongs to no zone: report only the day,
  // so an audit cell shows what was recorded rather than a converted midnight.
  const day = calendarDateOf(iso);
  if (day) return { date: day, time: "", zone: "" };
  const d = iso instanceof Date ? iso : new Date(iso);
  if (Number.isNaN(d.getTime())) return empty;
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = auditFormatter(opts.timeZone).formatToParts(d);
  } catch {
    return empty;
  }
  const get = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? "";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}:${get("second")}`,
    zone: get("timeZoneName"),
  };
}

/** `yyyy-mm-dd HH:MM:SS ZONE` — the single-line form of formatAuditDateTime. */
export function formatAuditDateTimeText(
  iso: string | Date | null | undefined,
  opts: { timeZone?: string } = {},
): string {
  const { date, time, zone } = formatAuditDateTime(iso, opts);
  if (!date) return "";
  return `${date} ${time} ${zone}`.trim();
}

/* ---------- A surface names its clock once ----------
 *
 * A surface (a page, a tab, a card, a report) names its zone once, where the
 * reader meets its times, and every time on it then reads bare. A time names
 * its own zone, by its abbreviation, only when it is in another zone, when
 * the surface's times straddle a change of the zone's offset (daylight
 * saving: 01:30 EDT and 01:30 EST are an hour apart), and when it leaves the
 * page (its full stamp, formatAuditDateTimeText). The helpers below are the
 * words, the abbreviation, the shapes and the straddle decision that
 * ClockScope, Instant and ClockNote (gawdux/primitives) are made of.
 */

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
export function instantOf(
  value: InstantInput | null | undefined,
): Date | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "string" && calendarDateOf(value)) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

const CANONICAL_ZONES = new Map<string, string>();

/** The runtime's own name for a zone (a link resolves to its zone), or the name given. */
function canonicalZone(timeZone: string): string {
  let canonical = CANONICAL_ZONES.get(timeZone);
  if (canonical === undefined) {
    try {
      canonical = new Intl.DateTimeFormat("en", {
        timeZone,
      }).resolvedOptions().timeZone;
    } catch {
      canonical = timeZone;
    }
    CANONICAL_ZONES.set(timeZone, canonical);
  }
  return canonical;
}

/**
 * Whether two zone names are one clock: America/Montreal is a link to
 * America/Toronto, so a Toronto time on a Montreal surface reads bare, while
 * America/New_York keeps the same hours today and is another zone.
 */
export function sameTimeZone(a: string, b: string): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return canonicalZone(a) === canonicalZone(b);
}

const OFFSET_FORMATTERS = new Map<string, Intl.DateTimeFormat>();

/** The zone's offset from UTC at an instant, in minutes (east positive), or null. */
function zoneOffsetMinutes(timeZone: string, at: Date): number | null {
  let formatter = OFFSET_FORMATTERS.get(timeZone);
  try {
    if (!formatter) {
      formatter = new Intl.DateTimeFormat("en-US", {
        timeZone,
        hourCycle: "h23",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
      });
      OFFSET_FORMATTERS.set(timeZone, formatter);
    }
    const parts = formatter.formatToParts(at);
    const get = (type: Intl.DateTimeFormatPartTypes): number =>
      Number(parts.find((p) => p.type === type)?.value ?? NaN);
    const wall = Date.UTC(
      get("year"),
      get("month") - 1,
      get("day"),
      get("hour") % 24,
      get("minute"),
      get("second"),
    );
    const offset = Math.round(
      (wall - Math.floor(at.getTime() / 1000) * 1000) / 60_000,
    );
    return Number.isFinite(offset) ? offset : null;
  } catch {
    return null;
  }
}

/** An offset as UTC's: "UTC-05:00", "UTC+05:30", "UTC" at zero. */
function offsetWords(minutes: number): string {
  if (minutes === 0) return "UTC";
  const sign = minutes < 0 ? "-" : "+";
  const whole = Math.abs(minutes);
  const hh = String(Math.floor(whole / 60)).padStart(2, "0");
  const mm = String(whole % 60).padStart(2, "0");
  return `UTC${sign}${hh}:${mm}`;
}

/** The zone's name as Intl gives it in `style`, or "" where it has none. */
function zoneNameAt(
  timeZone: string,
  at: Date,
  style: "longGeneric" | "long" | "shortGeneric",
  locale: string,
): string {
  try {
    return (
      new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: style })
        .formatToParts(at)
        .find((p) => p.type === "timeZoneName")?.value ?? ""
    );
  } catch {
    return "";
  }
}

/** The city of an IANA name: its last part, its underscores as spaces. */
function cityOf(timeZone: string): string {
  const slash = timeZone.lastIndexOf("/");
  if (slash < 0) return "";
  return timeZone.slice(slash + 1).replace(/_/g, " ");
}

/** What Intl says for a zone it has no name for: an offset ("GMT-05:00"). */
const OFFSET_NAME_RE = /^(?:GMT|UTC)(?:[+−-]|$)/;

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
export function zoneWords(
  timeZone: string,
  opts: { locale?: string; at?: InstantInput } = {},
): string {
  const words = zoneWordParts(timeZone, opts);
  if (!words.city) return words.name;
  return `${words.name} (${words.city})`;
}

/**
 * The parts of a zone's words: its name ("Eastern Time", "UTC", an offset
 * where Intl has no name, the name given where the runtime knows none) and
 * the city zoneWords adds to it ("" when the name already says it).
 */
function zoneWordParts(
  timeZone: string,
  opts: { locale?: string; at?: InstantInput },
): { name: string; city: string; named: boolean } {
  if (!timeZone) return { name: "", city: "", named: false };
  if (!isValidTimeZone(timeZone))
    return { name: timeZone, city: "", named: false };
  if (canonicalZone(timeZone) === "UTC")
    return { name: "UTC", city: "", named: false };
  const at = instantOf(opts.at) ?? new Date();
  const locale = opts.locale ?? "en";
  const name =
    zoneNameAt(timeZone, at, "longGeneric", locale) ||
    zoneNameAt(timeZone, at, "long", locale);
  if (!name || OFFSET_NAME_RE.test(name)) {
    const offset = zoneOffsetMinutes(timeZone, at);
    return {
      name: offset === null ? timeZone : offsetWords(offset),
      city: "",
      named: false,
    };
  }
  const city = /^Etc\//i.test(timeZone) ? "" : cityOf(timeZone);
  if (!city || name.toLowerCase().includes(city.toLowerCase()))
    return { name, city: "", named: true };
  return { name, city, named: true };
}

/** A year: whether a zone keeps one offset is read over the year from now. */
const YEAR_MS = 366 * 86_400_000;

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
export function clockNoteForms(
  timeZone: string,
  opts: { label?: string; locale?: string; at?: InstantInput } = {},
): string[] {
  const words = zoneWordParts(timeZone, opts);
  if (!words.name) return opts.label ? [opts.label] : [];
  const zone = words.city ? `${words.name} (${words.city})` : words.name;
  const candidates = [opts.label || `Times in ${zone}`, zone, words.name];
  if (words.named) {
    const at = instantOf(opts.at) ?? new Date();
    const locale = opts.locale ?? "en";
    const keepsOneOffset = () =>
      !straddlesOffsetChange(timeZone, {
        from: at,
        to: new Date(at.getTime() + YEAR_MS),
      });
    const short = zoneNameAt(timeZone, at, "shortGeneric", locale);
    if (short && !OFFSET_NAME_RE.test(short)) {
      // A zone that changes its offset never reads as one of its
      // abbreviations (either side of the year), which Intl gives for some
      // zones in some locales.
      const later = new Date(at.getTime() + YEAR_MS / 2);
      const abbreviation =
        short === zoneAbbreviation(timeZone, at) ||
        short === zoneAbbreviation(timeZone, later);
      if (!abbreviation || keepsOneOffset()) candidates.push(short);
    } else if (keepsOneOffset()) {
      const offset = zoneOffsetMinutes(timeZone, at);
      if (offset !== null) candidates.push(offsetWords(offset));
    }
  }
  const forms: string[] = [];
  for (const form of candidates) {
    const before = forms[forms.length - 1];
    if (form && (before === undefined || form.length < before.length))
      forms.push(form);
  }
  return forms;
}

/**
 * The zone's abbreviation at an instant: "EST" or "EDT" for Montreal either
 * side of a change, "GMT+1" where the runtime has no letters for it. It is
 * the zone the full stamp carries (formatAuditDateTimeText), so a time and
 * its title agree. A day, nonsense or an unknown zone give "".
 */
export function zoneAbbreviation(
  timeZone: string,
  at: InstantInput | null | undefined,
): string {
  const instant = instantOf(at);
  if (!instant || !timeZone) return "";
  return formatAuditDateTime(instant, { timeZone }).zone;
}

/** One day: the step a range is read at, finer than any two changes of offset. */
const DAY_MS = 86_400_000;
/** At most this many readings of a long range: its step widens past a day. */
const RANGE_READINGS = 2_000;

function isRange(
  times: Iterable<InstantInput | null | undefined> | InstantRange,
): times is InstantRange {
  return (
    typeof times === "object" &&
    times !== null &&
    !(Symbol.iterator in times) &&
    "from" in times &&
    "to" in times
  );
}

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
export function straddlesOffsetChange(
  timeZone: string,
  times: Iterable<InstantInput | null | undefined> | InstantRange,
): boolean {
  if (!isValidTimeZone(timeZone)) return false;
  if (isRange(times)) {
    const from = instantOf(times.from);
    const to = instantOf(times.to);
    if (!from || !to) return false;
    const start = Math.min(from.getTime(), to.getTime());
    const end = Math.max(from.getTime(), to.getTime());
    const first = zoneOffsetMinutes(timeZone, new Date(start));
    const step = Math.max(DAY_MS, Math.ceil((end - start) / RANGE_READINGS));
    for (let t = start + step; t < end; t += step)
      if (zoneOffsetMinutes(timeZone, new Date(t)) !== first) return true;
    return zoneOffsetMinutes(timeZone, new Date(end)) !== first;
  }
  let first: number | null = null;
  for (const value of times) {
    const at = instantOf(value);
    if (!at) continue;
    const offset = zoneOffsetMinutes(timeZone, at);
    if (offset === null) continue;
    if (first === null) first = offset;
    else if (offset !== first) return true;
  }
  return false;
}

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
export function formatInstant(
  value: InstantInput | null | undefined,
  opts: InstantFormatOptions = {},
): string {
  if (typeof value === "string") {
    const day = calendarDateOf(value);
    if (day) return day;
  }
  const at = instantOf(value);
  if (!at) return "";
  const { timeZone, shape = "datetime", zoned = false } = opts;
  if (shape === "relative")
    return formatRelativeDate(
      at.toISOString(),
      opts.now ?? Date.now(),
      timeZone ? { timeZone } : {},
    );
  const { date, time, zone } = formatAuditDateTime(
    at,
    timeZone ? { timeZone } : {},
  );
  if (!date) return "";
  const body =
    shape === "time"
      ? time.slice(0, 5)
      : shape === "stamp"
        ? `${date} ${time}`
        : `${date} ${time.slice(0, 5)}`;
  return zoned && zone ? `${body} ${zone}` : body;
}
