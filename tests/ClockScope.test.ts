/**
 * A surface names its clock once: ClockScope sets a surface's clock, Instant
 * reads it (bare on it, with its abbreviation in another zone or while the
 * scope's times straddle a change of offset, its full stamp always its
 * title), ClockNote names it wherever it is placed, the bar's zones
 * included, and clockFaults finds a surface whose bare times no note names
 * or whose bare times straddle a change. In development the scope says so
 * in the console too.
 */
import { cleanup, render } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ComponentProps } from 'svelte';
import Surface from './fixtures/ClockSurfaceHarness.svelte';
import Nested from './fixtures/ClockNestedHarness.svelte';
import Instant from '../src/lib/primitives/Instant.svelte';
import ClockNote from '../src/lib/primitives/ClockNote.svelte';
import { clockFaults } from '../src/lib/primitives/clock-faults';
import { formatAuditDateTime, formatAuditDateTimeText } from '../src/lib/utils/temporal';

const A = '2026-11-03T22:55:07Z'; // 17:55:07 EST
const B = '2026-11-04T14:05:00Z'; // 09:05:00 EST
const FIRST_0130 = '2026-11-01T05:30:00Z'; // 01:30 EDT
const SECOND_0130 = '2026-11-01T06:30:00Z'; // 01:30 EST
const MONTREAL = { timeZone: 'America/Montreal' };

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

/** Every time under `selector`: what it reads, its title, its moment and its kind. */
function timesIn(root: ParentNode, selector = '[data-times]') {
	return [...root.querySelectorAll(`${selector} time`)].map((time) => ({
		text: time.textContent,
		title: time.getAttribute('title'),
		datetime: time.getAttribute('datetime'),
		kind: (time as HTMLElement).dataset.instant
	}));
}

/** Let the effects run, and the scope's check after them. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

describe('a time on a surface with a clock', () => {
	it('reads bare on the surface clock, its full stamp with its zone as its title', () => {
		const { container } = render(Surface, { props: { at: [A, B] } });
		expect(timesIn(container)).toEqual([
			{
				text: '2026-11-03 17:55',
				title: '2026-11-03 17:55:07 EST',
				datetime: '2026-11-03T22:55:07.000Z',
				kind: 'bare'
			},
			{
				text: '2026-11-04 09:05',
				title: '2026-11-04 09:05:00 EST',
				datetime: '2026-11-04T14:05:00.000Z',
				kind: 'bare'
			}
		]);
		// The register's times too, in their own shape.
		expect(timesIn(container, 'table').map(({ text }) => text)).toEqual(['17:55', '09:05']);
	});

	it('names another zone by its abbreviation, and reads another name of the same clock bare', () => {
		const paris = render(Surface, { props: { at: [A], other: { at: A, zone: 'Europe/Paris' } } });
		const { date, time, zone } = formatAuditDateTime(A, { timeZone: 'Europe/Paris' });
		expect(timesIn(paris.container, '[data-other]')).toEqual([
			{
				text: `${date} ${time.slice(0, 5)} ${zone}`,
				title: formatAuditDateTimeText(A, { timeZone: 'Europe/Paris' }),
				datetime: '2026-11-03T22:55:07.000Z',
				kind: 'zoned'
			}
		]);
		cleanup();
		// America/Toronto is the Montreal clock under its other name.
		const toronto = render(Surface, { props: { at: [A], other: { at: A, zone: 'America/Toronto' } } });
		expect(timesIn(toronto.container, '[data-other]')[0]).toMatchObject({
			text: '2026-11-03 17:55',
			kind: 'bare'
		});
	});

	it('gives every time its abbreviation when the scope is given times that straddle a change', () => {
		const { container } = render(Surface, {
			props: { at: [FIRST_0130, SECOND_0130], times: [FIRST_0130, SECOND_0130] }
		});
		expect(timesIn(container)).toMatchObject([
			{ text: '2026-11-01 01:30 EDT', title: '2026-11-01 01:30:00 EDT', kind: 'zoned' },
			{ text: '2026-11-01 01:30 EST', title: '2026-11-01 01:30:00 EST', kind: 'zoned' }
		]);
		// The register on the same surface carries its abbreviation too.
		expect(timesIn(container, 'table').map(({ text }) => text)).toEqual(['17:55 EST', '09:05 EST']);
	});

	it('gives them abbreviations for a range that holds a change, or when told', () => {
		const range = render(Surface, {
			props: { at: [A], times: { from: '2026-10-25T00:00:00Z', to: '2026-11-07T00:00:00Z' } }
		});
		expect(timesIn(range.container)[0]!.text).toBe('2026-11-03 17:55 EST');
		cleanup();
		const told = render(Surface, { props: { at: [A], straddles: true } });
		expect(timesIn(told.container)[0]!.text).toBe('2026-11-03 17:55 EST');
		cleanup();
		// Times that hold no change leave them bare.
		const steady = render(Surface, { props: { at: [A, B], times: [A, B] } });
		expect(timesIn(steady.container).map(({ kind }) => kind)).toEqual(['bare', 'bare']);
	});

	it('names its zone, by its abbreviation, outside any scope', () => {
		const { container } = render(Instant, { props: { at: A, zone: 'America/Montreal' } });
		const time = container.querySelector('time')!;
		expect(time.textContent).toBe('2026-11-03 17:55 EST');
		expect(time.getAttribute('title')).toBe('2026-11-03 17:55:07 EST');
		expect(time.dataset.instant).toBe('zoned');
	});

	it('reads in its shapes; a day stays a day and a missing time is the empty value', () => {
		const shape = (props: Omit<ComponentProps<typeof Instant>, 'zone'>) => {
			const { container } = render(Instant, { props: { zone: 'America/Montreal', ...props } });
			const time = container.querySelector('time');
			const read = time
				? { text: time.textContent, kind: time.dataset.instant, title: time.getAttribute('title') }
				: { empty: container.querySelector('[data-empty-value]')?.textContent ?? null };
			cleanup();
			return read;
		};
		expect(shape({ at: A, shape: 'time' })).toMatchObject({ text: '17:55 EST' });
		expect(shape({ at: A, shape: 'stamp' })).toMatchObject({
			text: formatAuditDateTimeText(A, MONTREAL)
		});
		// A relative time names no zone; its title still gives the stamp.
		expect(shape({ at: A, shape: 'relative', now: Date.parse(A) + 3 * 3_600_000 })).toEqual({
			text: '3h ago',
			kind: 'relative',
			title: '2026-11-03 17:55:07 EST'
		});
		expect(shape({ at: '2026-09-04' })).toEqual({ text: '2026-09-04', kind: 'day', title: '2026-09-04' });
		expect(shape({ at: null })).toEqual({ empty: '-' });
		expect(shape({ at: 'broken', empty: '-' })).toEqual({ empty: '-' });
	});
});

describe('nested scopes', () => {
	it('lets an inner scope set its own clock, and a time on the outer clock name its zone there', () => {
		const { container } = render(Nested);
		expect(timesIn(container, '[data-outer]')[0]).toMatchObject({ text: '2026-11-03 17:55', kind: 'bare' });
		const paris = formatAuditDateTime(A, { timeZone: 'Europe/Paris' });
		expect(timesIn(container, '[data-inner]')[0]).toMatchObject({
			text: `${paris.date} ${paris.time.slice(0, 5)}`,
			title: formatAuditDateTimeText(A, { timeZone: 'Europe/Paris' }),
			kind: 'bare'
		});
		expect(timesIn(container, '[data-inner-montreal]')[0]).toMatchObject({
			text: '2026-11-03 17:55 EST',
			kind: 'zoned'
		});
		expect(container.querySelector('[data-inner-note]')!.textContent).toBe(
			'Times in Central European Time (Paris)'
		);
	});

	it('lets an inner scope with no zone keep the outer clock and straddle on its own times', () => {
		const { container } = render(Nested, {
			props: { inherit: true, innerTimes: [FIRST_0130, SECOND_0130], innerNote: false }
		});
		expect(timesIn(container, '[data-inner-pair]').map(({ text }) => text)).toEqual(['01:30 EDT', '01:30 EST']);
		expect(timesIn(container, '[data-inner]')[0]!.text).toBe('2026-11-03 17:55 EST');
		// The outer surface's times are still bare.
		expect(timesIn(container, '[data-outer]')[0]!.text).toBe('2026-11-03 17:55');
	});
});

describe('the clock note', () => {
	it("names the page's clock from the bar's left zone, which carries the page's clock", () => {
		const { container } = render(Surface, { props: { note: 'bar', barTime: B } });
		const bar = container.querySelector('[data-page-frame-bar]')!;
		const note = bar.querySelector('.cmd-bar-left > [data-clock-note]')!;
		expect(note.textContent).toBe('Times in Eastern Time (Montreal)');
		expect(note.classList.contains('gawdux-clock-note')).toBe(true);
		expect(note.getAttribute('title')).toBe('Times in Eastern Time (Montreal)');
		// A time in the bar reads the page's clock too.
		expect(timesIn(bar, '[data-bar-time]')).toMatchObject([{ text: '09:05', kind: 'bare' }]);
		// Once on the surface.
		expect(container.querySelectorAll('[data-clock-note]')).toHaveLength(1);
	});

	it("names it in a card's header and at a register's head", () => {
		const card = render(Surface, { props: { note: 'card' } });
		expect(card.container.querySelector('.card-container-header [data-clock-note]')!.textContent).toBe(
			'Times in Eastern Time (Montreal)'
		);
		cleanup();
		const table = render(Surface, { props: { note: 'table', words: 'Site time: Eastern Time (Montreal)' } });
		expect(table.container.querySelector('.card-header-tools [data-clock-note]')!.textContent).toBe(
			'Site time: Eastern Time (Montreal)'
		);
	});

	it('draws nothing outside a scope', () => {
		const { container } = render(ClockNote);
		expect(container.querySelector('[data-clock-note]')).toBeNull();
	});
});

describe('a surface whose clock no note names', () => {
	it('is found by clockFaults, and not once a note names it, wherever it stands', () => {
		render(Surface, { props: { note: 'none' } });
		expect(clockFaults(document)).toEqual([
			'4 times read bare in Eastern Time (Montreal) and no ClockNote names that clock'
		]);
		cleanup();
		for (const note of ['bar', 'card', 'table'] as const) {
			render(Surface, { props: { note } });
			expect(clockFaults(document), note).toEqual([]);
			cleanup();
		}
	});

	it('is found when its bare times straddle a change of offset', () => {
		render(Surface, { props: { at: [FIRST_0130, SECOND_0130], straddles: false } });
		expect(clockFaults(document)).toEqual([
			'4 times read bare in Eastern Time (Montreal) and straddle a change of its offset: give their ClockScope its times'
		]);
	});

	it('takes an outer note on the same clock as naming an inner scope, and never one on another clock', () => {
		render(Nested, { props: { innerZone: 'America/Montreal', innerNote: false, pair: false } });
		expect(clockFaults(document)).toEqual([]);
		cleanup();
		render(Nested, { props: { innerNote: false } });
		expect(clockFaults(document)).toEqual([
			'3 times read bare in Central European Time (Paris) and no ClockNote names that clock'
		]);
	});

	it('is said in the console in development, once, and not when a note names it', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		render(Surface, { props: { note: 'none' } });
		await settle();
		expect(warn).toHaveBeenCalledTimes(1);
		expect(String(warn.mock.calls[0]![0])).toContain(
			'4 times read bare in Eastern Time (Montreal) and no ClockNote names that clock'
		);
		cleanup();
		warn.mockClear();
		render(Surface, { props: { note: 'bar' } });
		await settle();
		expect(warn).not.toHaveBeenCalled();
	});
});
