import { building } from "$app/env";
import { MAGDB_BASE_URL, type Catalog, type MagazineDetail } from "$src/lib/magdb";

/**
 * Server-side access to the public MagDB API, for server load functions.
 *
 * MagDB has no endpoint for one issue. A page about one issue must get the JSON of its
 * whole magazine (up to about 180 KB). A build prerenders many such pages, so during the
 * build each response is kept in memory and every page uses the same copy. Then a build
 * fetches each magazine one time, and all pages show the same data.
 *
 * In development and on the live server, there is no cache, and each call fetches fresh data.
 *
 * Callers must not change the returned objects, because other pages use the same objects.
 */

const buildCache = new Map<string, Promise<unknown>>();

async function fetchJSON<T>(path: string): Promise<T> {
    const response = await fetch(`${MAGDB_BASE_URL}${path}`);
    if (!response.ok) {
        throw new Error(`MagDB ${path}: HTTP ${response.status}`);
    }
    return (await response.json()) as T;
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
