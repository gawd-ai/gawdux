import type { SurfaceFeedbackAction } from './PageFeedback.svelte';
type $$ComponentProps = {
    actionError?: string | null;
    loadError?: string | null;
    loadErrorAction?: SurfaceFeedbackAction | null;
    tone?: 'error' | 'success' | 'info';
    dismissable?: boolean;
    notice?: string | null;
    noticeTone?: 'warning' | 'info' | 'success';
    /** Draws the standing notice as a compact band (PageFeedback `compact`):
        a meta line's type, so a phone register's rows stay up. */
    noticeCompact?: boolean;
    ondismiss?: () => void;
};
declare const SurfaceFeedback: import("svelte").Component<$$ComponentProps, {}, "">;
type SurfaceFeedback = ReturnType<typeof SurfaceFeedback>;
export default SurfaceFeedback;
