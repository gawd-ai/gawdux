import type { Snippet } from 'svelte';
import { type ClockScopeState } from './clock-scope.svelte';
type $$ComponentProps = {
    clock: ClockScopeState;
    children?: Snippet;
};
declare const ClockBridge: import("svelte").Component<$$ComponentProps, {}, "">;
type ClockBridge = ReturnType<typeof ClockBridge>;
export default ClockBridge;
