import { tvFamilies, tvFamily } from "$src/data/tv-hry/games.server";
import { tvMatrixOf } from "$src/data/tv-hry/matrix.server";
import { error } from "@sveltejs/kit";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = () => tvFamilies.map(({ slug }) => ({ slug }));

export const load: PageServerLoad = ({ params }) => {
    const family = tvFamily(params.slug);
    if (!family) {
        error(404, "Game family not found");
    }
    return {
        family: { slug: family.slug, name: family.name },
        // The comparison of all games, with the family's games alone and without the properties
        // which aren't about any of them
        matrix: tvMatrixOf(family.games),
    };
};
