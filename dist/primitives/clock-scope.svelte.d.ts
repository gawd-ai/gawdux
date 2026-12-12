/**
 * A surface's clock (ClockScope), published to what the surface holds:
 * the times it shows (Instant) and the one note that names it (ClockNote).
 * The bar's zones (PageCommandBar, PageCommandBarCenter,
 * PageCommandBarRight) carry it to what they put in the bar, which the page
 * frame renders outside the page.
 */
export declare const CLOCK_SCOPE_CONTEXT: unique symbol;
/** A surface's clock, as what the surface holds reads it (`getSurfaceClock`). */
export interface SurfaceClock {
    /** The scope's id, as its note and its bare times carry it in the page. */
    readonly id: string;
    /** The IANA zone the surface's times read in. */
    readonly zone: string;
    /**
     * Whether the surface's times straddle a change of the zone's offset
     * (daylight saving): then every time on it carries its abbreviation.
     */
    readonly straddles: boolean;
    /**
     * The scopes whose note names this surface's times: this one, then each
     * enclosing scope on the same clock, nearest first.
     */
    readonly names: readonly string[];
    /** Whether a note names this clock: in this scope, or in an enclosing one on the same clock. */
    readonly named: boolean;
}
/** The surface's clock, or undefined outside any ClockScope. */
export declare function getSurfaceClock(): SurfaceClock | undefined;
/**
 * What a ClockScope publishes. The zone and the straddle are the scope's
 * props, read through getters so they follow them; the notes and the bare
 * times register while they are drawn, so the scope knows whether its clock
 * is named and what it shows bare.
 */
export declare class ClockScopeState implements SurfaceClock {
    #private;
    readonly id: string;
    readonly outer: ClockScopeState | null;
    constructor(id: string, outer: ClockScopeState | null, zone: () => string, straddles: () => boolean);
    get zone(): string;
    get straddles(): boolean;
    get names(): string[];
    get named(): boolean;
    /** How many times the scope draws bare. */
    get bareTimes(): number;
    /** A note names this clock while it is drawn; the release unregisters it. */
    holdNote(): () => void;
    /** A time reads bare on this clock while it is drawn; the release unregisters it. */
    holdBare(at: Date): () => void;
    /**
     * What is wrong with the clock as drawn: bare times no note names, and
     * bare times that straddle a change of offset. The words clockFaults
     * gives for a rendered surface.
     */
    faults(): string[];
    /**
     * In development, says once in the console what is wrong with the clock,
     * after the page and its bar are drawn. Called from the scope's effect,
     * which re-runs as notes and bare times come and go.
     */
    check(): (() => void) | undefined;
}
/** The words for bare times no note names. */
export declare function unnamedFault(count: number, zone: string): string;
/** The words for bare times that straddle a change of offset. */
export declare function straddleFault(count: number, zone: string): string;
