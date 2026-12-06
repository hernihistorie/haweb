import type { BulanciMap } from "$src/data/bulanci/maps.server";
import { compareStrings } from "$src/lib/list/search";
import { compareKnown, defineSort, type Sort, type SortKeyOf } from "$src/lib/list/sort";
import { localizeHref } from "$src/lib/paraglide/runtime";

export const MAPS_PATH = "/projects/bulanci/maps";

/** How many maps each gallery on the Play page shows: two full rows on a wide screen */
export const PLAY_GALLERY_SIZE = 10;

/** Localized link to the map's own page */
export const mapHref = (map: Pick<BulanciMap, "id" | "slug">): string =>
    localizeHref(`${MAPS_PATH}/${map.id}-${map.slug}/`);

/**
 * The map's .eap file (served by files/[file]/+server.ts). The same in every language, since
 * the Bulánci web player loads maps by URL.
 */
export const mapFileHref = (map: Pick<BulanciMap, "id">): string =>
    `${MAPS_PATH}/files/${map.id}.eap`;

/** Localized link to the map list with the given filters */
export function mapListHref(filters: Record<string, string>): string {
    const query = new URLSearchParams(filters).toString();
    return localizeHref(`${MAPS_PATH}/`) + (query ? `?${query}` : "");
}

export const PAGE_SIZE = 25;

/** URL parameter value standing for an unknown author, year or place */
export const UNKNOWN = "-";

/** `places` sorts by the number of places of occurrence */
export const mapSort = defineSort(
    ["places", "name", "year", "author"],
    { key: "places", desc: true },
    ["places"],
);
export type MapSortKey = SortKeyOf<typeof mapSort>;

/** Compares maps by the given sort. Unknown years and authors always go last. */
export function compareMaps(a: BulanciMap, b: BulanciMap, sort: Sort<MapSortKey>): number {
    const byName = compareStrings(a.name, b.name);
    switch (sort.key) {
        case "places":
            return (
                (sort.desc ? -1 : 1) *
                    (a.placesOfOccurrence.length - b.placesOfOccurrence.length) || byName
            );
        case "name":
            return (sort.desc ? -1 : 1) * byName;
        case "year":
            return compareKnown(a.year, b.year, (x, y) => x - y, sort.desc) || byName;
        case "author":
            return compareKnown(a.authors[0], b.authors[0], compareStrings, sort.desc) || byName;
    }
}
