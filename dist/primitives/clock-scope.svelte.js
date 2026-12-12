import { getContext, untrack } from 'svelte';
import { sameTimeZone, straddlesOffsetChange, zoneWords } from '../utils/temporal';
/**
 * A surface's clock (ClockScope), published to what the surface holds:
 * the times it shows (Instant) and the one note that names it (ClockNote).
 * The bar's zones (PageCommandBar, PageCommandBarCenter,
 * PageCommandBarRight) carry it to what they put in the bar, which the page
 * frame renders outside the page.
 */
export const CLOCK_SCOPE_CONTEXT = Symbol('clock-scope');
/** The surface's clock, or undefined outside any ClockScope. */
export function getSurfaceClock() {
    const clock = getContext(CLOCK_SCOPE_CONTEXT);
    return clock && clock.zone ? clock : undefined;
}
/**
 * Whether the host runs in development: Vite's `import.meta.env.DEV`. The
 * literal is load-bearing and stays written out in full: Vite rewrites that
 * exact expression, and any other read of `import.meta.env` (an alias, an
 * optional chain) reaches a proxy that throws under `vite dev`, which the
 * catch below would turn into "not in development" and silence the check.
 * With no bundler to define it (plain node, a bundle of its own) the
 * expression throws, and that is not development.
 */
function inDevelopment() {
    try {
        return import.meta.env.DEV === true;
    }
    catch {
        return false;
    }
}
/**
 * What a ClockScope publishes. The zone and the straddle are the scope's
 * props, read through getters so they follow them; the notes and the bare
 * times register while they are drawn, so the scope knows whether its clock
 * is named and what it shows bare.
 */
export class ClockScopeState {
    id;
    outer;
    #zone;
    #straddles;
    #notes = $state(0);
    #bare = $state(0);
    /** The moments drawn bare, for the development check (not reactive). */
    #bareAt = new Set();
    #warned = false;
    constructor(id, outer, zone, straddles) {
        this.id = id;
        this.outer = outer;
        this.#zone = zone;
        this.#straddles = straddles;
    }
    get zone() {
        return this.#zone();
    }
    get straddles() {
        return this.#straddles();
    }
    get names() {
        const names = [this.id];
        for (let outer = this.outer; outer && sameTimeZone(outer.zone, this.zone); outer = outer.outer)
            names.push(outer.id);
        return names;
    }
    get named() {
        if (this.#notes > 0)
            return true;
        return !!this.outer && sameTimeZone(this.outer.zone, this.zone) && this.outer.named;
    }
    /** How many times the scope draws bare. */
    get bareTimes() {
        return this.#bare;
    }
    /** A note names this clock while it is drawn; the release unregisters it. */
    holdNote() {
        untrack(() => this.#notes++);
        return () => untrack(() => this.#notes--);
    }
    /** A time reads bare on this clock while it is drawn; the release unregisters it. */
    holdBare(at) {
        const entry = { at };
        this.#bareAt.add(entry);
        untrack(() => this.#bare++);
        return () => {
            this.#bareAt.delete(entry);
            untrack(() => this.#bare--);
        };
    }
    /**
     * What is wrong with the clock as drawn: bare times no note names, and
     * bare times that straddle a change of offset. The words clockFaults
     * gives for a rendered surface.
     */
    faults() {
        const count = this.#bare;
        if (count === 0)
            return [];
        const found = [];
        if (!this.named)
            found.push(unnamedFault(count, this.zone));
        if (straddlesOffsetChange(this.zone, [...this.#bareAt].map(({ at }) => at)))
            found.push(straddleFault(count, this.zone));
        return found;
    }
    /**
     * In development, says once in the console what is wrong with the clock,
     * after the page and its bar are drawn. Called from the scope's effect,
     * which re-runs as notes and bare times come and go.
     */
    check() {
        if (!inDevelopment() || this.#warned)
            return;
        // Read here, so the effect runs again as they change.
        const bare = this.#bare;
        void this.named;
        void this.zone;
        if (bare === 0)
            return;
        const timer = setTimeout(() => {
            const found = this.faults();
            if (found.length === 0 || this.#warned)
                return;
            this.#warned = true;
            console.warn(`[gawdux] ClockScope ${this.zone}: ${found.join('; ')}. A surface names its clock once: place one ClockNote in its scope (in the command bar, a card's header or a table's head), and give the scope the times it shows when they straddle a change of offset.`);
        }, 0);
        return () => clearTimeout(timer);
    }
}
/** The words for bare times no note names. */
export function unnamedFault(count, zone) {
    return `${count} ${count === 1 ? 'time reads' : 'times read'} bare in ${zoneWords(zone)} and no ClockNote names that clock`;
}
/** The words for bare times that straddle a change of offset. */
export function straddleFault(count, zone) {
    return `${count} ${count === 1 ? 'time reads' : 'times read'} bare in ${zoneWords(zone)} and straddle a change of its offset: give their ClockScope its times`;
}
