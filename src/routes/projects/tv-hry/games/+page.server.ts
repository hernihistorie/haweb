import {
    summarizeProperty,
    tvFamilies,
    tvGames,
    tvGamesSheet,
    tvProperties,
} from "$src/data/tv-hry/games.server";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = () => ({
    sheet: tvGamesSheet,
    games: tvGames,
    families: tvFamilies.map(({ slug, name, games }) => ({ slug, name, gameCount: games.length })),
    properties: tvProperties.map(summarizeProperty),
});
