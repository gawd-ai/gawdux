import { describe, expect, it } from 'vitest';
import { dateInRange, parseDate } from '../src/lib/primitives/date-field';

describe('a calendar date as the house writes it', () => {
	it('reads what a person types as YYYY-MM-DD', () => {
		const cases: Array<[string, string]> = [
			['2026-12-05', '2026-12-05'],
			['2026-12-5', '2026-12-05'],
			['2026-1-5', '2026-01-05'],
			['2026/12/05', '2026-12-05'],
			['2026.12.05', '2026-12-05'],
			['20261205', '2026-12-05'],
			['  2026-12-05 ', '2026-12-05'],
			['2028-02-29', '2028-02-29'],
			['2000-02-29', '2000-02-29'],
			['1000-01-01', '1000-01-01'],
			['9999-12-31', '9999-12-31']
		];
		for (const [text, value] of cases) expect(parseDate(text), text).toBe(value);
	});

	it('reads no text as no value', () => {
		for (const text of ['', '   ', null, undefined]) expect(parseDate(text)).toBe('');
	});

	it('reads nothing else as a date', () => {
		for (const text of [
			// Not a day the month has.
			'2026-02-30',
			'2026-02-29',
			'1900-02-29',
			'2026-04-31',
			'2026-13-01',
			'2026-00-10',
			'2026-12-00',
			// A year outside 1000 to 9999.
			'0999-12-31',
			'00261205',
			'10000-01-01',
			// Day or month first: which is which depends on who wrote it.
			'12/05/2026',
			'05.12.2026',
			'5-12-2026',
			// Mixed separators, partial dates, words.
			'2026-12/05',
			'2026-12',
			'2026-12-',
			'2026',
			'2026125',
			'2026-12-05T00:00',
			'Dec 5, 2026',
			'today'
		]) {
			expect(parseDate(text), text).toBeNull();
		}
	});

	it('tells whether a date lies between its bounds, both included', () => {
		expect(dateInRange('2026-12-05', '2026-12-01', '2026-12-31')).toBe(true);
		expect(dateInRange('2026-12-01', '2026-12-01', '2026-12-31')).toBe(true);
		expect(dateInRange('2026-12-31', '2026-12-01', '2026-12-31')).toBe(true);
		expect(dateInRange('2026-11-30', '2026-12-01', '2026-12-31')).toBe(false);
		expect(dateInRange('2027-01-01', '2026-12-01', '2026-12-31')).toBe(false);
		expect(dateInRange('2027-01-01', '2026-12-01')).toBe(true);
		expect(dateInRange('2020-01-01', undefined, '2026-12-31')).toBe(true);
		expect(dateInRange('2020-01-01', '', 'not a date')).toBe(true);
	});
});
