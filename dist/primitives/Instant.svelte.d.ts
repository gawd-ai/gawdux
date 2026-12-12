import { type InstantInput, type InstantShape } from '../utils/temporal';
type $$ComponentProps = {
    /** The moment: an ISO-8601 string, a Date or epoch milliseconds. */
    at: InstantInput | null | undefined;
    /** How it reads: `time`, `datetime`, `stamp` or `relative`. */
    shape?: InstantShape;
    /** The zone it reads in when it is not the surface's clock. */
    zone?: string;
    /** The clock a `relative` time is read against, in epoch milliseconds. */
    now?: number;
    /** The empty value's mark, for a missing time. */
    empty?: string;
    className?: string;
};
declare const Instant: import("svelte").Component<$$ComponentProps, {}, "">;
type Instant = ReturnType<typeof Instant>;
export default Instant;
