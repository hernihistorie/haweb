import { tvGame, tvGames, tvNeighbours } from "$src/data/tv-hry/games.server";
import { tvListedProperties, tvMarkedValues } from "$src/data/tv-hry/matrix.server";
import { error } from "@sveltejs/kit";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = () => tvGames.map(({ slug }) => ({ slug }));

export const load: PageServerLoad = ({ params }) => {
    const game = tvGame(params.slug);
    if (!game) {
        error(404, "Game not found");
    }
    return {
        game,
        // Without what isn't about a game like this one
        rows: tvMarkedValues([game], tvListedProperties([game])),
        // The other versions of the game, which share its heading in the spreadsheet
        versions: tvGames
            .filter((other) => game.group && other.group?.name === game.group.name)
            .map(({ slug, name, versionName }) => ({ slug, name: versionName ?? name })),
        neighbours: tvNeighbours(game.slug),
    };
};
