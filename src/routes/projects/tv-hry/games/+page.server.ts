import {
    summarizeProperty,
    tvFamilies,
    tvGamesSheet,
    tvProperties,
} from "$src/data/tv-hry/games.server";
import { tvMatrix } from "$src/data/tv-hry/matrix.server";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = () => ({
    sheet: tvGamesSheet,
    // All games against the properties which are abridged into marks
    matrix: tvMatrix,
    families: tvFamilies.map(({ slug, name, games }) => ({ slug, name, gameCount: games.length })),
    properties: tvProperties.map(summarizeProperty),
});
