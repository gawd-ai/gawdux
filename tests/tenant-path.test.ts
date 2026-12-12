import { describe, expect, it } from 'vitest';
import { TENANT_PATH_PREFIX, tenantPath } from '../src/lib/utils';

describe('tenantPath', () => {
	it('puts a tenant page under /t/{slug}', () => {
		expect(TENANT_PATH_PREFIX).toBe('/t');
		expect(tenantPath('acme')).toBe('/t/acme');
		expect(tenantPath('acme', '/')).toBe('/t/acme');
		expect(tenantPath('acme-2', '/rooms/4')).toBe('/t/acme-2/rooms/4');
		expect(tenantPath('acme', '?tab=readers')).toBe('/t/acme?tab=readers');
		expect(tenantPath('acme', '#top')).toBe('/t/acme#top');
	});
	it('refuses what is not a slug or a path', () => {
		for (const slug of ['', 'Acme', '-acme', 'a/b', 'a'.repeat(64)]) expect(() => tenantPath(slug)).toThrow(TypeError);
		for (const path of ['rooms', 'https://other.example', '//other.example']) expect(() => tenantPath('acme', path)).toThrow(TypeError);
	});
});
