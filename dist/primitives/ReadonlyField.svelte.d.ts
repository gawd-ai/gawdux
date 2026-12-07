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
declare const ReadonlyField: $$__sveltets_2_IsomorphicComponent<{
    label: string;
    value?: unknown;
    /** What a missing value reads: a lone mark (a dash) is drawn as the
            house's empty value (EmptyValue), muted at the text's middle; words
            read as words. */ emptyText?: string;
    className?: string;
}, {
    [evt: string]: CustomEvent<any>;
}, {}, {}, string>;
type ReadonlyField = InstanceType<typeof ReadonlyField>;
export default ReadonlyField;
