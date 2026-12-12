/**
 * Links to a tenant's pages (the platform's tenant addresses): every page and
 * API of a tenant is under `/t/{slug}`, on every hostname and in every
 * deployment, so a product writes no prefix by hand. Pure: safe in the
 * browser and on the server. A base path the app is served under is the
 * host's to add, as for any other link.
 */
export declare const TENANT_PATH_PREFIX = "/t";
/**
 * `tenantPath('acme', '/rooms/4')` is `/t/acme/rooms/4`; with no path it is
 * the tenant's home, `/t/acme`. The path starts with `/`, `?` or `#`.
 */
export declare function tenantPath(slug: string, path?: string): string;
