import { type Component } from 'svelte';
type $$ComponentProps = {
    /** The one question: the act and the item it acts on. */
    title?: string | null | undefined;
    /** Only what follows the act, drawn under the title; absent when nothing does. */
    message?: string | null | undefined;
    /** Shown under the message, in the error tone, until the next attempt. */
    error?: string | null | undefined;
    /** `status` announces the message politely (a result to acknowledge). */
    live?: 'status' | null | undefined;
    /** Free-form tag for the decision (`data-kind`), for tests and styling hooks. */
    kind?: string | null | undefined;
    /** null hides Cancel: a result the operator only acknowledges. */
    cancelLabel?: string | null | undefined;
    /** A value to hand over (an access code), shown selectable under the message. */
    code?: string | null | undefined;
    confirmLabel: string;
    busyLabel?: string | undefined;
    confirmColor?: 'red' | 'green' | 'blue' | undefined;
    /** The act's icon (the one the page's act showed: the trash for a
        delete); the check when absent. Cancel carries the house's cancel
        icon, as every pair's does. */
    confirmIcon?: Component<{
        class?: string;
    }> | undefined;
    busy?: boolean | undefined;
    disabled?: boolean | undefined;
    focusTarget?: HTMLElement | null | undefined;
    focusFallback?: (() => HTMLElement | null) | undefined;
    onconfirm: () => void;
    oncancel: () => void;
};
declare const PageCommandBarConfirm: Component<$$ComponentProps, {}, "">;
type PageCommandBarConfirm = ReturnType<typeof PageCommandBarConfirm>;
export default PageCommandBarConfirm;
