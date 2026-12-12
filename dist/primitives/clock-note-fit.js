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
export function formFits(width, room) {
    return width <= room + 1 / 64;
}
/** The longest form whose width fits the room; the last when none does. */
export function chooseForm(widths, room) {
    const index = widths.findIndex((width) => formFits(width, room));
    return index < 0 ? Math.max(0, widths.length - 1) : index;
}
/** The type a note's words are drawn in: the widths are read again when it changes. */
function typeOf(style) {
    return [
        style.font,
        style.fontVariantNumeric,
        style.fontFeatureSettings,
        style.letterSpacing,
        style.wordSpacing,
        style.textTransform
    ].join('|');
}
/** Each form's width in the note's own type, from a probe the note holds for one read. */
function measureForms(note, forms) {
    const probe = document.createElement('span');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText =
        'position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;width:max-content;pointer-events:none';
    const items = forms.map((form) => {
        const item = document.createElement('span');
        item.style.cssText = 'display:block;width:max-content;white-space:nowrap';
        item.textContent = form;
        probe.append(item);
        return item;
    });
    note.append(probe);
    try {
        return items.map((item) => item.getBoundingClientRect().width);
    }
    finally {
        probe.remove();
    }
}
/**
 * Fits `note` to its room: `show(index)` gets the index into `forms` to
 * show, each time it changes.
 */
export function fitClockNote(note, forms, show) {
    let live = true;
    let type = '';
    let widths = [];
    let shown = 0;
    const fit = () => {
        if (!live || forms.length < 2)
            return;
        // Not drawn (a hidden tab): nothing to read until it is.
        if (note.getClientRects().length === 0)
            return;
        const style = getComputedStyle(note);
        const now = typeOf(style);
        if (now !== type || widths.length !== forms.length) {
            type = now;
            widths = measureForms(note, forms);
            // No layout to read: the whole words stay.
            if (widths.every((width) => width === 0)) {
                widths = [];
                return;
            }
            // Set only when they change: the box they hold is what the room is read from.
            const full = `${widths[0]}px`;
            const least = `${widths[widths.length - 1]}px`;
            if (note.style.getPropertyValue('--gawdux-clock-note-full') !== full)
                note.style.setProperty('--gawdux-clock-note-full', full);
            if (note.style.getPropertyValue('--gawdux-clock-note-least') !== least)
                note.style.setProperty('--gawdux-clock-note-least', least);
        }
        if (widths.length === 0)
            return;
        const room = note.getBoundingClientRect().width;
        const index = chooseForm(widths, room);
        if (index !== shown) {
            shown = index;
            show(index);
        }
    };
    const sized = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => fit());
    sized?.observe(note);
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    const fontsArrived = () => {
        type = '';
        fit();
    };
    fonts?.addEventListener?.('loadingdone', fontsArrived);
    void fonts?.ready?.then(fontsArrived);
    if (sized)
        fit();
    return {
        fit,
        destroy() {
            live = false;
            sized?.disconnect();
            fonts?.removeEventListener?.('loadingdone', fontsArrived);
            note.style.removeProperty('--gawdux-clock-note-full');
            note.style.removeProperty('--gawdux-clock-note-least');
        }
    };
}
