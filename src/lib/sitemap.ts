/**
 * The sitemap of the website, for search engines.  scripts/build_site_indexes.ts writes it after
 * `vite build`, and src/routes/sitemap.xml serves it.  It cannot be a static file: the server of
 * `vite build` serves only the static files that existed during its build.
 *
 * Node runs scripts/build_site_indexes.ts directly, and that script imports this module.  Thus,
 * this module can use aliases such as `$src` only to import types.
 */

export const SITEMAP_PATH = "build/sitemap.xml";
