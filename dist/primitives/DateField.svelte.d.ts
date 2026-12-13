type $$ComponentProps = {
    /** "YYYY-MM-DD", or empty. */
    value?: string;
    /** The typed text is not a date, or not one in range (shown once the field is left). */
    invalid?: boolean;
    /** The input's id, for the page's `<label for>`; one is made when absent. */
    id?: string;
    /** Posts the value with a form. */
    name?: string;
    /** The field's name when no `<label for={id}>` names it. */
    label?: string;
    required?: boolean;
    disabled?: boolean;
    /** The first date allowed, "YYYY-MM-DD". */
    min?: string;
    /** The last date allowed, "YYYY-MM-DD". */
    max?: string;
    placeholder?: string;
    /** What text that is not a date says under the field. */
    invalidText?: string;
    /** What a date outside `min` to `max` says under the field; worded from them when absent. */
    rangeText?: string;
    /** The calendar button's name. */
    pickerLabel?: string;
    /** More descriptions of the field (a FormField's error). */
    describedBy?: string;
    /** Classes on the field's box (a width). */
    className?: string;
    /** Classes on the input. */
    inputClass?: string;
    /** Span the container's width (a filter panel, a form grid), the button at its end. */
    fill?: boolean;
    /** A value the field settled on (left, Enter, chosen in the picker, or cleared). */
    onchange?: (value: string) => void;
};
declare const DateField: import("svelte").Component<$$ComponentProps, {
    reset: (next?: string) => void;
}, "invalid" | "value">;
type DateField = ReturnType<typeof DateField>;
export default DateField;
