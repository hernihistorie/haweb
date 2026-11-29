import { tvGamesSheet } from "$src/data/tv-hry/games.server";
import { tvMatrix } from "$src/data/tv-hry/matrix.server";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = () => ({
    sheet: tvGamesSheet,
    matrix: tvMatrix,
});
