import type { ListPagination } from './list-pagination';
import type { ListSort } from './list-query';
import type { SurfaceFeedbackAction } from './PageFeedback.svelte';
import type { SurfaceNoticeTone } from './surface-feedback-context';
interface $$__sveltets_2_IsomorphicComponent<Props extends Record<string, any> = any, Events extends Record<string, any> = any, Slots extends Record<string, any> = any, Exports = {}, Bindings = string> {
    new (options: import('svelte').ComponentConstructorOptions<Props>): import('svelte').SvelteComponent<Props, Events, Slots> & {
        $$bindings?: Bindings;
    } & Exports;
    (internal: unknown, props: Props & {
        $$events?: Events;
        $$slots?: Slots;
    }): Exports & {
        $set?: any;
        $on?: any;
    };
    z_$$bindings?: Bindings;
}
type $$__sveltets_2_PropsWithChildren<Props, Slots> = Props & (Slots extends {
    default: any;
} ? Props extends Record<string, never> ? any : {
    children?: any;
} : {});
declare const ListPageScaffold: $$__sveltets_2_IsomorphicComponent<$$__sveltets_2_PropsWithChildren<{
    showFooter?: boolean;
    /** Declarative pagination — when provided, the scaffold renders the
            pill into the bar's RIGHT zone. Pages no longer wire up `slot="footer"`
            individually. Pass `null` (or omit) to hide pagination entirely. */ pagination?: ListPagination | null;
    className?: string;
    /** Feedback props mirror EditablePageScaffold; see ListSurface. */ actionError?: string | null | undefined;
    feedbackTone?: "error" | "success" | "info";
    loadError?: string | null | undefined;
    loadErrorAction?: SurfaceFeedbackAction | null;
    dismissableFeedback?: boolean;
    notice?: string | null | undefined;
    noticeTone?: SurfaceNoticeTone;
    /** The notice drawn compact; see ListSurface. */ noticeCompact?: boolean;
    /** The register's sort, which its column heads set above the compact
            width: the list's toolbar draws it as the house phone sort at or
            below it, "Sort by" under the filters (FilterBar's `sort`). */ sort?: ListSort | undefined;
}, {
    actions: {};
    rail: {};
    filters: {};
    default: {};
    footer: {};
}>, {
    dismiss: CustomEvent<void>;
} & {
    [evt: string]: CustomEvent<any>;
}, {
    actions: {};
    rail: {};
    filters: {};
    default: {};
    footer: {};
}, {}, string>;
type ListPageScaffold = InstanceType<typeof ListPageScaffold>;
export default ListPageScaffold;
