import { describe, expect, it } from 'vitest';
import { parseTime, stepTime, timeMinutes, timeOfMinutes } from '../src/lib/primitives/time-field';

describe('a time of day on the 24-hour clock', () => {
	it('reads what a person types as HH:MM', () => {
		const cases: Array<[string, string]> = [
			['0600', '06:00'],
			['600', '06:00'],
			['6', '06:00'],
			['06', '06:00'],
			['6:00', '06:00'],
			['6.00', '06:00'],
			['6h30', '06:30'],
			['6 30', '06:30'],
			[' 18:30 ', '18:30'],
			['18 : 30', '18:30'],
			['1830', '18:30'],
			['18', '18:00'],
			['123', '01:23'],
			['930', '09:30'],
			['0000', '00:00'],
			['23:59', '23:59'],
			['00:00', '00:00']
		];
		for (const [text, value] of cases) expect(parseTime(text), text).toBe(value);
	});

	it('reads no text as no value', () => {
		for (const text of ['', '   ', null, undefined]) expect(parseTime(text)).toBe('');
	});

	it('reads nothing else as a time', () => {
		for (const text of ['24', '2400', '24:00', '18:60', '960', '6:3', '18:', '6.', '6h', '12345', 'six', '6pm', '06:00 AM', '-1', '1:2:3']) {
			expect(parseTime(text), text).toBeNull();
		}
	});

	it('counts minutes from midnight and back, around the day', () => {
		expect(timeMinutes('06:30')).toBe(390);
		expect(timeMinutes('')).toBeNull();
		expect(timeMinutes('25:00')).toBeNull();
		expect(timeOfMinutes(390)).toBe('06:30');
		expect(timeOfMinutes(1440)).toBe('00:00');
		expect(timeOfMinutes(-1)).toBe('23:59');
	});

	it('steps the hour or the minutes, around the day', () => {
		expect(stepTime('06:30', 'hour', 1)).toBe('07:30');
		expect(stepTime('23:30', 'hour', 1)).toBe('00:30');
		expect(stepTime('00:30', 'hour', -1)).toBe('23:30');
		expect(stepTime('06:30', 'minute', 1)).toBe('06:31');
		expect(stepTime('23:59', 'minute', 1)).toBe('00:00');
		expect(stepTime('00:00', 'minute', -1)).toBe('23:59');
		expect(stepTime('09:00', 'minute', 1, 15)).toBe('09:15');
		expect(stepTime('09:07', 'minute', 1, 15)).toBe('09:15');
		expect(stepTime('09:07', 'minute', -1, 15)).toBe('09:00');
		expect(stepTime('', 'minute', -1)).toBe('00:00');
		expect(stepTime(null, 'hour', 1)).toBe('00:00');
	});
});
