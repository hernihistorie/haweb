import { tvFamilies, tvFamily, tvValues } from "$src/data/tv-hry/games.server";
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
        rows: tvValues(family.games),
    };
};
