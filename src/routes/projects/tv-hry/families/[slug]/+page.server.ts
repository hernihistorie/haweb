import { tvFamilies, tvFamily } from "$src/data/tv-hry/games.server";
import { tvListedProperties, tvMarkedValues } from "$src/data/tv-hry/matrix.server";
import { error } from "@sveltejs/kit";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = () => tvFamilies.map(({ slug }) => ({ slug }));

export const load: PageServerLoad = ({ params }) => {
    const family = tvFamily(params.slug);
    if (!family) {
        error(404, "Game family not found");
    }
    return {
        family,
        // Without what isn't about any of the family's games
        rows: tvMarkedValues(family.games, tvListedProperties(family.games)),
    };
};
