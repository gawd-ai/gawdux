import type { Component } from 'svelte';
export type ConfirmationCommandColor = 'red' | 'green' | 'blue';
export interface ConfirmationCommandRequest {
    id: number;
    /** The one question: the act and the item it acts on. */
    title: string;
    /** Only what follows the act, or absent when nothing does. */
    message?: string | undefined;
    confirmLabel: string;
    busyLabel?: string;
    confirmColor?: ConfirmationCommandColor;
    /** The act's icon (the trash for a delete); the check when absent. */
    confirmIcon?: Component<{
        class?: string;
    }>;
    focusTarget: HTMLElement | null;
    focusFallback?: () => HTMLElement | null;
}
/** The house presentation's props: it owns the markup, the keys and the focus. */
export interface ConfirmationCommandPresentationProps {
    request: ConfirmationCommandRequest;
    busy: boolean;
    error: string | null;
    onconfirm: () => void;
    oncancel: () => void;
}
export interface ConfirmationCommandSurfaceProps {
    request: ConfirmationCommandRequest | null;
    busy?: boolean;
    error?: string | null;
    onconfirm: () => void;
    oncancel: () => void;
}
