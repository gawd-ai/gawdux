import { describe, expect, it } from 'vitest';
import { revealLeft } from '../src/lib/primitives/open-tab-in-view';

// Where a strip scrolls to show its open tab whole, clear of its fades. The
// strip as drawn is measured in Chromium (tests/page-tabs-strip.geometry.test.ts);
// here the arithmetic: eight 44px tabs 52px apart from 8px, a 286px lane, a
// 24px fade, and the strip's rest positions (each tab's start less 8px).
const TABS = Array.from({ length: 8 }, (_, index) => ({ left: 8 + index * 52, right: 52 + index * 52 }));
const LANE = { width: 286, min: 0, max: 424 - 286, margin: 24 };
const SNAPS = TABS.map((tab) => tab.left - 8);

describe('revealLeft', () => {
	it('leaves the strip where it is while the tab already shows, clear of the fades', () => {
		expect(revealLeft({ ...LANE, tab: TABS[0]!, scrollLeft: 0, snaps: SNAPS })).toBe(0);
		expect(revealLeft({ ...LANE, tab: TABS[3]!, scrollLeft: 52, snaps: SNAPS })).toBe(52);
	});

	it('scrolls to the nearest rest position that shows the tab clear of the fades', () => {
		// The seventh tab (320..364): 104 shows it 26px from the lane's end;
		// 102, the least scroll, is no rest position, and the snap would move it.
		expect(revealLeft({ ...LANE, tab: TABS[6]!, scrollLeft: 0, snaps: SNAPS })).toBe(104);
		// From the strip's end back to the second tab: the start, where no fade is drawn.
		expect(revealLeft({ ...LANE, tab: TABS[1]!, scrollLeft: 138, snaps: SNAPS })).toBe(0);
		// From the strip's end back to the third tab: 52 leaves it 60px in, past the start's fade.
		expect(revealLeft({ ...LANE, tab: TABS[2]!, scrollLeft: 138, snaps: SNAPS })).toBe(52);
	});

	it("rests the first and the last tab against the strip's ends", () => {
		expect(revealLeft({ ...LANE, tab: TABS[0]!, scrollLeft: 138, snaps: SNAPS })).toBe(0);
		expect(revealLeft({ ...LANE, tab: TABS[7]!, scrollLeft: 0, snaps: SNAPS })).toBe(138);
	});

	it('takes the least scroll on a strip that does not snap', () => {
		expect(revealLeft({ ...LANE, tab: TABS[6]!, scrollLeft: 0 })).toBe(102);
		expect(revealLeft({ ...LANE, tab: TABS[2]!, scrollLeft: 138 })).toBe(88);
	});

	it('shows the start of a tab wider than the lane less its fades', () => {
		const wide = { left: 300, right: 560 };
		expect(revealLeft({ ...LANE, max: 600, tab: wide, scrollLeft: 0 })).toBe(276);
	});
});
