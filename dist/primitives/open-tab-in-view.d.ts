/**
 * A tab strip that scrolls sideways keeps its open tab in view: the open tab
 * stands whole inside the strip and clear of the fades at its edges
 * (`scrollEdges`), so the reader always sees which tab is open, also when
 * the page opens on a tab past the ones that fit (a link to that tab).
 *
 * `openTabInView` brings the open tab (`[role="tab"].active`) into view as
 * the strip mounts, at once and with no animation, so the first paint shows
 * it; when the open tab changes (a press, a link, the address), with a
 * smooth scroll unless the reader prefers reduced motion; and a tab that
 * takes the focus (the keyboard) the same way. While the reader has not
 * scrolled the strip by hand, a change of the strip's or the open tab's
 * size (the page's status arriving or changing, a font) keeps the open tab
 * in view too. It scrolls the strip alone, never the page around it, and
 * does nothing while every tab shows. A strip that snaps its tabs
 * (`.gawdux-tab-strip`) is scrolled to one of its rest positions, so the
 * snap that follows a scroll never moves the tab back under a fade.
 *
 * The same holds for any strip with one current item: a row of filter
 * pills keeps its pressed pill in view (`current` and `item` name them).
 */
/** A box along the strip's inline axis, in CSS px. */
export type InlineBox = {
    left: number;
    right: number;
};
/**
 * Where the strip scrolls (its `scrollLeft`) so `tab` stands whole inside
 * it and clear of the fades it draws at that position: `margin` wide at an
 * edge where more of the strip lies, none at an edge it rests against. The
 * tab is given in the strip's scroll coordinates (its box's left at
 * `scrollLeft` 0); `min` and `max` bound `scrollLeft`. With `snaps`, the
 * strip's rest positions, the answer is one of them or an end; without,
 * any position. Of the positions that show the tab, the one nearest the
 * strip's own; the strip's own when it already does. When none can (a tab
 * wider than the strip less its fades), the tab's start.
 */
export declare function revealLeft({ tab, scrollLeft, width, min, max, margin, snaps }: {
    tab: InlineBox;
    scrollLeft: number;
    width: number;
    min: number;
    max: number;
    margin: number;
    snaps?: readonly number[];
}): number;
/** What a strip holds: its current item, and the items that take the focus. */
export type StripItems = {
    current: string;
    item: string;
};
/**
 * Keeps the open tab of `strip` in view as it mounts, changes or takes the
 * focus; with `items`, the strip's current item and its items.
 */
export declare function openTabInView(strip: HTMLElement, items?: StripItems): {
    destroy(): void;
};
