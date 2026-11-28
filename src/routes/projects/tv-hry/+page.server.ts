import { tvGamesSheet } from "$src/data/tv-hry/games.server";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = () => ({
    // The full name of the games' comparison, which is one of the project's sections
    gamesTitle: tvGamesSheet.title,
});
