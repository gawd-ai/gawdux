/**
 * What is wrong with the clocks of a rendered page: for each ClockScope
 * whose times read bare, whether no ClockNote names its clock (its own, or
 * an enclosing scope's on the same clock) and whether its bare times
 * straddle a change of the zone's offset, which bare read as one clock when
 * they are not. A clean page answers `[]`.
 *
 * It reads what Instant and ClockNote draw: a bare time is
 * `time[data-instant="bare"]` carrying its scope's names (`data-clock`) and
 * zone (`data-clock-zone`), a note `[data-clock-note]` carrying its scope's
 * id. Give it the whole document (the default) for a page whose note is in
 * the command bar, which the page frame draws outside the page. A host's DOM
 * test calls it after rendering a surface:
 *
 * ```ts
 * render(DeparturesPage, { props });
 * expect(clockFaults()).toEqual([]);
 * ```
 */
export declare function clockFaults(root?: ParentNode): string[];
