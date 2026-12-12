import { straddlesOffsetChange } from '../utils/temporal';
import { straddleFault, unnamedFault } from './clock-scope.svelte';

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
export function clockFaults(root: ParentNode = document): string[] {
	const notes = new Set(
		[...root.querySelectorAll<HTMLElement>('[data-clock-note]')].map((note) => note.dataset.clockNote ?? '')
	);
	const scopes = new Map<string, { zone: string; names: string[]; at: string[] }>();
	for (const time of root.querySelectorAll<HTMLElement>('time[data-instant="bare"][data-clock]')) {
		const names = (time.dataset.clock ?? '').split(/\s+/).filter(Boolean);
		const id = names[0];
		if (!id) continue;
		const scope = scopes.get(id) ?? { zone: time.dataset.clockZone ?? '', names, at: [] };
		scope.at.push(time.getAttribute('datetime') ?? '');
		scopes.set(id, scope);
	}
	const found: string[] = [];
	for (const { zone, names, at } of scopes.values()) {
		if (!names.some((name) => notes.has(name))) found.push(unnamedFault(at.length, zone));
		if (straddlesOffsetChange(zone, at)) found.push(straddleFault(at.length, zone));
	}
	return found;
}
