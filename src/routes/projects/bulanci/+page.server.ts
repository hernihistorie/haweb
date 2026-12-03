import { bulanciAuthors } from "$src/data/bulanci/authors.server";
import { bulanciWebGraph } from "$src/data/bulanci/webGraph.server";
import { bulanciWebs } from "$src/data/bulanci/webDetails.server";
import { hostingService } from "$src/data/bulanci/webs.server";
import { bulanciMaps } from "$src/data/bulanci/maps.server";
import { compareMaps, DEFAULT_SORT } from "./maps/mapList";
import { compareAuthors, DEFAULT_AUTHOR_SORT } from "./authors/authorList";
import type { PageServerLoad } from "./$types";

/** How many of the most widespread maps are shown before linking to the full list */
const TOP_MAPS_LIMIT = 9;

/** How many of the most prolific individual authors are shown before linking to all of them */
const TOP_AUTHORS_LIMIT = 8;

export const load: PageServerLoad = async () => {
    return {
        // The default sort is by the number of places of occurrence
        topMaps: bulanciMaps
            .toSorted((a, b) => compareMaps(a, b, DEFAULT_SORT))
            .slice(0, TOP_MAPS_LIMIT),
        mapCount: bulanciMaps.length,
        // The default sort is by the number of maps
        topAuthors: bulanciAuthors
            .filter((author) => !author.isClan)
            .toSorted((a, b) => compareAuthors(a, b, DEFAULT_AUTHOR_SORT))
            .slice(0, TOP_AUTHORS_LIMIT),
        authorCount: bulanciAuthors.length,
        webGraph: bulanciWebGraph,
        // Only what the preview of the network shows
        webs: Object.fromEntries(
            bulanciWebs.map((web) => [
                web.id,
                { hostingService: hostingService(web), screenshot: web.screenshot?.src ?? null },
            ]),
        ),
        webCount: bulanciWebs.length,
    };
};
