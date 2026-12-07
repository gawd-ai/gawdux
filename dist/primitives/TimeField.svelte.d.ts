type $$ComponentProps = {
    /** "HH:MM", or empty. */
    value?: string;
    /** The typed text is not a time (shown once the field is left). */
    invalid?: boolean;
    /** The input's id, for the page's `<label for>`; one is made when absent. */
    id?: string;
    /** Posts the value with a form. */
    name?: string;
    /** The field's name when no `<label for={id}>` names it. */
    label?: string;
    required?: boolean;
    disabled?: boolean;
    /** How far an arrow key moves the minutes. */
    minuteStep?: number;
    placeholder?: string;
    /** What an invalid time says under the field. */
    invalidText?: string;
    /** More descriptions of the field (a FormField's error). */
    describedBy?: string;
    /** Classes on the field's box (a width). */
    className?: string;
    /** Classes on the input. */
    inputClass?: string;
    /** A value the field settled on (typed, stepped or cleared). */
    onchange?: (value: string) => void;
};
declare const TimeField: import("svelte").Component<$$ComponentProps, {}, "invalid" | "value">;
type TimeField = ReturnType<typeof TimeField>;
export default TimeField;
