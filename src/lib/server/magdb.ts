import { building } from "$app/env";
import { MAGDB_BASE_URL, type Catalog, type MagazineDetail } from "$src/lib/magdb";

/**
 * Server-side access to the public MagDB API, for server load functions.
 *
 * MagDB has no endpoint for one issue. A page about one issue must get the JSON of its
 * whole magazine (up to about 180 KB). A build prerenders many such pages, so during the
 * build each response is kept in memory and every page uses the same copy. All pages then
 * show the same data. SvelteKit calls `entries` and renders the pages in two different
 * processes, so a build fetches each magazine two times.
 *
 * In development and on the live server, there is no cache, and each call fetches fresh data.
 *
 * Callers must not change the returned objects, because other pages use the same objects.
 */

const buildCache = new Map<string, Promise<unknown>>();

const ATTEMPTS = 3;
const RETRY_DELAY_MS = 1000;

/**
 * One attempt to fetch a JSON file. Returns the data, or the reason for a failure that can
 * go away if you try again: a network error or an HTTP 5xx error. For example, the server can
 * close a keep-alive connection that Node uses again. Other HTTP errors throw an error.
 */
async function tryFetchJSON<T>(path: string): Promise<{ data: T } | { failure: string }> {
    let response: Response;
    try {
        response = await fetch(`${MAGDB_BASE_URL}${path}`);
    } catch (error) {
        return { failure: String(error) };
    }
    if (!response.ok) {
        if (response.status < 500) {
            throw new Error(`MagDB ${path}: HTTP ${response.status}`);
        }
        return { failure: `HTTP ${response.status}` };
    }
    try {
        return { data: (await response.json()) as T };
    } catch (error) {
        return { failure: String(error) };
    }
}

/**
 * Fetches a JSON file from the MagDB API, with up to 3 attempts. Many pages can use one
 * request, so one short failure would remove all of them from the build.
 */
async function fetchJSON<T>(path: string): Promise<T> {
    for (let attempt = 1; ; attempt++) {
        const result = await tryFetchJSON<T>(path);
        if ("data" in result) {
            return result.data;
        }
        if (attempt === ATTEMPTS) {
            throw new Error(`MagDB ${path}: ${result.failure} (after ${ATTEMPTS} attempts)`);
        }
        console.warn(`MagDB ${path}: ${result.failure}, trying again`);
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * attempt));
    }
}

function fetchCachedJSON<T>(path: string): Promise<T> {
    if (!building) {
        return fetchJSON<T>(path);
    }
    // Keep the promise, not the result: pages that render at the same time
    // then share one request.
    let promise = buildCache.get(path);
    if (!promise) {
        promise = fetchJSON<T>(path).catch((error: unknown) => {
            // Do not keep a failed request. The next page tries again.
            buildCache.delete(path);
            throw error;
        });
        buildCache.set(path, promise);
    }
    return promise as Promise<T>;
}

/** All magazines in MagDB */
export function fetchCatalog(): Promise<Catalog> {
    return fetchCachedJSON<Catalog>("/catalog.json");
}

/**
 * A magazine with all its issues
 * @param magazineId The magazine's slug, or its id if it has no slug
 */
export function fetchMagazineDetail(magazineId: string | number): Promise<MagazineDetail> {
    return fetchCachedJSON<MagazineDetail>(
        `/catalog/magazine-detail/${encodeURIComponent(magazineId)}.json`,
    );
}
