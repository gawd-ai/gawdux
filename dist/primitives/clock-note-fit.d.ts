/**
 * Which of its forms a clock note (ClockNote) shows: the longest that fits
 * its place whole ("Times in Eastern Time (Montreal)", "Eastern Time
 * (Montreal)", "Eastern Time", "ET"; clockNoteForms), the last cut with an
 * ellipsis only when even it does not fit.
 *
 * It measures the room, never the words it shows. Each form's width is read
 * in the note's own type from a probe it removes at once; the room is the
 * note's box, which no form it shows can change: in the bar's left zone the
 * box holds the whole words' width (`--gawdux-clock-note-full`) and shrinks
 * only to the line's room, and in a card's header it takes the room the
 * title leaves, no less than its shortest form (`--gawdux-clock-note-least`).
 * So a shorter form never shrinks the box and brings back a longer one: one
 * room gives one form, whichever way the width went, and choosing a form
 * changes no box a ResizeObserver watches.
 *
 * It reads again when the note's box changes size and when a web font
 * arrives (the widths are read again when the note's type changes). With no
 * layout to read (no ResizeObserver, every width 0, as under jsdom) the
 * note keeps its whole words, as the server draws it.
 */
/** A form fits its room: a sixty-fourth of a pixel's slack, the layout's unit. */
export declare function formFits(width: number, room: number): boolean;
/** The longest form whose width fits the room; the last when none does. */
export declare function chooseForm(widths: readonly number[], room: number): number;
export type ClockNoteFit = {
    /** Reads the note again. */
    fit(): void;
    destroy(): void;
};
/**
 * Fits `note` to its room: `show(index)` gets the index into `forms` to
 * show, each time it changes.
 */
export declare function fitClockNote(note: HTMLElement, forms: readonly string[], show: (index: number) => void): ClockNoteFit;
