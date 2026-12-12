import type { Snippet } from 'svelte';
import { type InstantInput, type InstantRange } from '../utils/temporal';
type $$ComponentProps = {
    /** The surface's IANA zone; the enclosing scope's when absent. */
    zone?: string;
    /** The instants the surface shows, or the range it shows, for the straddle. */
    times?: Iterable<InstantInput | null | undefined> | InstantRange;
    /** Whether the surface's times straddle a change of offset, outright. */
    straddles?: boolean;
    children?: Snippet;
};
declare const ClockScope: import("svelte").Component<$$ComponentProps, {}, "">;
type ClockScope = ReturnType<typeof ClockScope>;
export default ClockScope;
