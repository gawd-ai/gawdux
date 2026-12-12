import { describe, expect, it } from "vitest";
import {
  calendarDateOf,
  clockNoteForms,
  formatCalendarDate,
  formatDate,
  todayInZone,
  isValidTimeZone,
  formatAuditDateTime,
  formatAuditDateTimeText,
  formatRelativeDate,
  formatAbsoluteDateTime,
  formatInstant,
  instantOf,
  sameTimeZone,
  straddlesOffsetChange,
  zoneAbbreviation,
  zoneWords,
} from "../src/lib/utils/temporal";

describe("calendar days and instants", () => {
  it("never interprets midnight instants as calendar days", () => {
    expect(calendarDateOf("2026-09-04")).toBe("2026-09-04");
    expect(calendarDateOf("2026-09-04T00:00:00.000Z")).toBeNull();
    expect(calendarDateOf(new Date("2026-09-04T00:00:00.000Z"))).toBeNull();
    expect(
      formatAuditDateTime("2026-09-04T00:00:00.000Z", {
        timeZone: "America/Toronto",
      }),
    ).toEqual({ date: "2026-09-03", time: "20:00:00", zone: "EDT" });
  });
  it("never invents a time or shifts a recorded calendar day", () => {
    expect(formatCalendarDate("2026-09-04")).toBe(
      new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }).format(new Date("2026-09-04Z")),
    );
    expect(formatDate("2026-09-04")).toBe("2026-09-04");
    expect(
      formatAuditDateTime("2026-09-04", { timeZone: "Pacific/Honolulu" }),
    ).toEqual({ date: "2026-09-04", time: "", zone: "" });
  });
  it("derives a site day explicitly and retains DST-aware zones", () => {
    const now = new Date("2026-01-01T01:00:00Z");
    expect(todayInZone("America/Toronto", now)).toBe("2025-12-31");
    expect(todayInZone("Pacific/Auckland", now)).toBe("2026-01-01");
    expect(isValidTimeZone("America/Toronto")).toBe(true);
    expect(isValidTimeZone("Not/AZone")).toBe(false);
    expect(
      formatAuditDateTimeText("2026-01-15T03:10:00Z", {
        timeZone: "America/Toronto",
      }),
    ).toBe("2026-01-14 22:10:00 EST");
  });
  it("retains local locale formatting and an injected relative clock", () => {
    const iso = "2026-07-11T05:24:38Z";
    expect(formatAbsoluteDateTime(iso)).toBe(new Date(iso).toLocaleString());
    expect(formatRelativeDate(iso, Date.parse("2026-07-11T05:27:38Z"))).toBe(
      "3m ago",
    );
    expect(formatRelativeDate(iso, Date.parse("2026-07-12T05:24:38Z"))).toBe(
      "yesterday",
    );
    expect(formatRelativeDate("broken")).toBe("");
    expect(formatAuditDateTimeText("broken")).toBe("");
  });
});

// Montreal's 2026 changes: 2026-03-08 02:00 EST becomes 03:00 EDT (07:00Z),
// and 2026-11-01 02:00 EDT becomes 01:00 EST (06:00Z), so 01:30 happens twice
// that night, an hour apart.
const BEFORE_SPRING = "2026-03-08T06:59:00Z"; // 01:59 EST
const AFTER_SPRING = "2026-03-08T07:00:00Z"; // 03:00 EDT
const FIRST_0130 = "2026-11-01T05:30:00Z"; // 01:30 EDT
const SECOND_0130 = "2026-11-01T06:30:00Z"; // 01:30 EST

describe("a surface's clock", () => {
  it("names a zone in words: its generic name and its city", () => {
    expect(zoneWords("America/Montreal")).toBe("Eastern Time (Montreal)");
    expect(zoneWords("America/Toronto")).toBe("Eastern Time (Toronto)");
    expect(zoneWords("America/Vancouver")).toBe("Pacific Time (Vancouver)");
    // The city of a three-part name, its underscores as spaces.
    expect(zoneWords("America/Argentina/Buenos_Aires")).toBe(
      "Argentina Standard Time (Buenos Aires)",
    );
    // A name that already says its city does not say it twice.
    expect(zoneWords("Europe/Moscow")).toBe("Moscow Standard Time");
  });

  it("falls back soundly: UTC, a fixed offset, an unknown zone, none", () => {
    for (const utc of ["UTC", "Etc/UTC", "GMT", "Etc/GMT"])
      expect(zoneWords(utc), utc).toBe("UTC");
    // Etc/GMT+5 is five hours west: its sign is the reverse of the offset.
    expect(zoneWords("Etc/GMT+5")).toBe("UTC-05:00");
    expect(zoneWords("Etc/GMT-14")).toBe("UTC+14:00");
    expect(zoneWords("Not/AZone")).toBe("Not/AZone");
    expect(zoneWords("")).toBe("");
  });

  it("gives a clock note's forms, longest first, never an abbreviation of the moment", () => {
    // What a note gives way through where its place cannot hold its words.
    expect(clockNoteForms("America/Montreal")).toEqual([
      "Times in Eastern Time (Montreal)",
      "Eastern Time (Montreal)",
      "Eastern Time",
      "ET",
    ]);
    // Either side of a change it is the same "ET", never EST or EDT.
    for (const at of ["2026-01-15T12:00:00Z", "2026-07-15T12:00:00Z"])
      expect(clockNoteForms("America/Montreal", { at }), at).toEqual(
        clockNoteForms("America/Montreal"),
      );
    // UTC has one short name; a zone Intl has no name for, its offset.
    for (const utc of ["UTC", "Etc/UTC"])
      expect(clockNoteForms(utc), utc).toEqual(["Times in UTC", "UTC"]);
    expect(clockNoteForms("Etc/GMT+5")).toEqual([
      "Times in UTC-05:00",
      "UTC-05:00",
    ]);
    // A name that already says its city has no form without it.
    expect(clockNoteForms("Europe/Moscow")).toEqual([
      "Times in Moscow Standard Time",
      "Moscow Standard Time",
      "Moscow Time",
    ]);
    // A zone that keeps one offset may read as its only abbreviation.
    expect(clockNoteForms("America/Regina").at(-1)).toBe("CST");
    // The host's own words come first, then the zone's.
    expect(
      clockNoteForms("America/Montreal", {
        label: "Site time: Eastern Time (Montreal)",
      }),
    ).toEqual([
      "Site time: Eastern Time (Montreal)",
      "Eastern Time (Montreal)",
      "Eastern Time",
      "ET",
    ]);
    // A form no shorter than the one before it is left out.
    expect(clockNoteForms("America/Montreal", { label: "Local" })).toEqual([
      "Local",
      "ET",
    ]);
    expect(clockNoteForms("Not/AZone")).toEqual([
      "Times in Not/AZone",
      "Not/AZone",
    ]);
    expect(clockNoteForms("")).toEqual([]);
  });

  it("gives a zone's abbreviation at an instant, either side of a change", () => {
    expect(zoneAbbreviation("America/Montreal", BEFORE_SPRING)).toBe("EST");
    expect(zoneAbbreviation("America/Montreal", AFTER_SPRING)).toBe("EDT");
    expect(zoneAbbreviation("America/Montreal", FIRST_0130)).toBe("EDT");
    expect(zoneAbbreviation("America/Montreal", SECOND_0130)).toBe("EST");
    expect(zoneAbbreviation("America/Montreal", new Date(SECOND_0130))).toBe(
      "EST",
    );
    // The abbreviation the full stamp carries (formatAuditDateTimeText).
    expect(zoneAbbreviation("Europe/Paris", SECOND_0130)).toBe(
      formatAuditDateTime(SECOND_0130, { timeZone: "Europe/Paris" }).zone,
    );
    // A day has no moment, so no abbreviation; nor has nonsense.
    expect(zoneAbbreviation("America/Montreal", "2026-11-01")).toBe("");
    expect(zoneAbbreviation("America/Montreal", "broken")).toBe("");
    expect(zoneAbbreviation("Not/AZone", SECOND_0130)).toBe("");
  });

  it("formats an instant bare or with its abbreviation, in each shape", () => {
    const montreal = { timeZone: "America/Montreal" };
    expect(formatInstant(FIRST_0130, { ...montreal, shape: "time" })).toBe(
      "01:30",
    );
    expect(formatInstant(SECOND_0130, { ...montreal, shape: "time" })).toBe(
      "01:30",
    );
    // Either side of the change, the abbreviation tells the two apart.
    expect(
      formatInstant(FIRST_0130, { ...montreal, shape: "time", zoned: true }),
    ).toBe("01:30 EDT");
    expect(
      formatInstant(SECOND_0130, { ...montreal, shape: "time", zoned: true }),
    ).toBe("01:30 EST");
    expect(formatInstant(SECOND_0130, montreal)).toBe("2026-11-01 01:30");
    expect(formatInstant(SECOND_0130, { ...montreal, zoned: true })).toBe(
      "2026-11-01 01:30 EST",
    );
    expect(formatInstant(SECOND_0130, { ...montreal, shape: "stamp" })).toBe(
      "2026-11-01 01:30:00",
    );
    expect(
      formatInstant(SECOND_0130, { ...montreal, shape: "stamp", zoned: true }),
    ).toBe(formatAuditDateTimeText(SECOND_0130, montreal));
    // Another zone reads its own clock and its own abbreviation.
    expect(
      formatInstant(SECOND_0130, { timeZone: "America/Vancouver", zoned: true }),
    ).toBe("2026-10-31 23:30 PDT");
    // A Date and epoch milliseconds read as the same moment.
    expect(formatInstant(new Date(SECOND_0130), montreal)).toBe(
      "2026-11-01 01:30",
    );
    expect(formatInstant(Date.parse(SECOND_0130), montreal)).toBe(
      "2026-11-01 01:30",
    );
  });

  it("says a relative time with no zone, its far days in the zone given", () => {
    const now = Date.parse("2026-11-01T12:00:00Z");
    expect(
      formatInstant(SECOND_0130, {
        timeZone: "America/Montreal",
        shape: "relative",
        zoned: true,
        now,
      }),
    ).toBe("5h ago");
    // Ten days back is a day, and the day is the zone's: 2026-10-22 02:00Z
    // is still Oct 21 in Vancouver.
    const far = "2026-10-22T02:00:00Z";
    const day = (timeZone: string) =>
      new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        timeZone,
      }).format(new Date(far));
    expect(formatRelativeDate(far, now, { timeZone: "America/Vancouver" })).toBe(
      day("America/Vancouver"),
    );
    expect(formatRelativeDate(far, now, { timeZone: "Asia/Tokyo" })).toBe(
      day("Asia/Tokyo"),
    );
    expect(day("America/Vancouver")).not.toBe(day("Asia/Tokyo"));
  });

  it("keeps a day a day and gives nothing for nothing", () => {
    expect(
      formatInstant("2026-09-04", {
        timeZone: "Pacific/Honolulu",
        zoned: true,
      }),
    ).toBe("2026-09-04");
    expect(formatInstant(null, { timeZone: "America/Montreal" })).toBe("");
    expect(formatInstant("broken", { timeZone: "America/Montreal" })).toBe("");
    expect(instantOf("2026-09-04")).toBeNull();
    expect(instantOf("broken")).toBeNull();
    expect(instantOf("")).toBeNull();
    expect(instantOf(SECOND_0130)?.toISOString()).toBe(
      "2026-11-01T06:30:00.000Z",
    );
  });

  it("decides whether times straddle a change of the zone's offset", () => {
    const zone = "America/Montreal";
    // Both on daylight time: no change between them.
    expect(straddlesOffsetChange(zone, ["2026-10-31T12:00:00Z", FIRST_0130])).toBe(
      false,
    );
    // 01:30 EDT and 01:30 EST: the change lies between them.
    expect(straddlesOffsetChange(zone, [FIRST_0130, SECOND_0130])).toBe(true);
    expect(straddlesOffsetChange(zone, [BEFORE_SPRING, AFTER_SPRING])).toBe(
      true,
    );
    // Dates and milliseconds count; a day, nonsense and nothing do not.
    expect(
      straddlesOffsetChange(zone, [
        new Date(FIRST_0130),
        Date.parse(SECOND_0130),
      ]),
    ).toBe(true);
    expect(
      straddlesOffsetChange(zone, [FIRST_0130, "2026-12-01", "broken", null]),
    ).toBe(false);
    expect(straddlesOffsetChange(zone, [])).toBe(false);
    expect(straddlesOffsetChange(zone, [SECOND_0130])).toBe(false);
  });

  it("decides it for a range, a change inside it included", () => {
    const zone = "America/Montreal";
    expect(
      straddlesOffsetChange(zone, {
        from: "2026-10-25T00:00:00Z",
        to: "2026-11-07T00:00:00Z",
      }),
    ).toBe(true);
    // Within one summer, no change.
    expect(
      straddlesOffsetChange(zone, {
        from: "2026-06-01T00:00:00Z",
        to: "2026-08-31T00:00:00Z",
      }),
    ).toBe(false);
    // Standard time at both ends, two changes inside.
    expect(
      straddlesOffsetChange(zone, {
        from: "2026-02-01T00:00:00Z",
        to: "2026-12-01T00:00:00Z",
      }),
    ).toBe(true);
    // An hour that holds the change, given backwards.
    expect(
      straddlesOffsetChange(zone, { from: SECOND_0130, to: FIRST_0130 }),
    ).toBe(true);
    // A zone with no daylight saving never straddles.
    for (const steady of ["UTC", "Asia/Tokyo"])
      expect(
        straddlesOffsetChange(steady, {
          from: "2026-01-01T00:00:00Z",
          to: "2026-12-31T00:00:00Z",
        }),
        steady,
      ).toBe(false);
    expect(
      straddlesOffsetChange("Not/AZone", [FIRST_0130, SECOND_0130]),
    ).toBe(false);
  });

  it("knows two names of one clock from two clocks", () => {
    // Montreal is Toronto's clock under another name (an IANA link).
    expect(sameTimeZone("America/Montreal", "America/Toronto")).toBe(true);
    expect(sameTimeZone("America/Montreal", "America/Montreal")).toBe(true);
    // New York keeps the same hours today but is another zone.
    expect(sameTimeZone("America/Montreal", "America/New_York")).toBe(false);
    expect(sameTimeZone("UTC", "Etc/UTC")).toBe(true);
    expect(sameTimeZone("Not/AZone", "Not/AZone")).toBe(true);
    expect(sameTimeZone("Not/AZone", "America/Toronto")).toBe(false);
  });
});
