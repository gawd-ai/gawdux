/**
 * An empty value's placeholder: a lone mark a host draws where a value is
 * missing (a dash). `EmptyValue` draws it the one house way
 * (`.gawdux-empty-value`, tokens.css "An empty value"): in the muted ink of
 * an empty value, as a short rule at the middle of the text's x-height,
 * one em wide, the same in the body's face and a readout's monospace face.
 * The mark itself stays in the text, unpainted, so a copy and a screen
 * reader still have it.
 */
/** Whether `text` is a lone placeholder mark, nothing else (spaces aside). */
export declare function isEmptyValueMark(text: string | null | undefined): boolean;
