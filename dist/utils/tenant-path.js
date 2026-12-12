/**
 * Links to a tenant's pages (the platform's tenant addresses): every page and
 * API of a tenant is under `/t/{slug}`, on every hostname and in every
 * deployment, so a product writes no prefix by hand. Pure: safe in the
 * browser and on the server. A base path the app is served under is the
 * host's to add, as for any other link.
 */
export const TENANT_PATH_PREFIX = '/t';
const SLUG = /^[a-z0-9][a-z0-9-]{0,62}$/;
/**
 * `tenantPath('acme', '/rooms/4')` is `/t/acme/rooms/4`; with no path it is
 * the tenant's home, `/t/acme`. The path starts with `/`, `?` or `#`.
 */
export function tenantPath(slug, path = '') {
    if (!SLUG.test(slug))
        throw new TypeError(`Not a tenant slug: ${JSON.stringify(slug)}`);
    if (path && !/^[/?#]/.test(path))
        throw new TypeError('A tenant path starts with /, ? or #.');
    if (path.startsWith('//'))
        throw new TypeError('A tenant path is a path, not another site.');
    return `${TENANT_PATH_PREFIX}/${slug}${path === '/' ? '' : path}`;
}
