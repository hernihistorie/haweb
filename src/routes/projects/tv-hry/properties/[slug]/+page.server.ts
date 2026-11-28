import { tvGames, tvProperties, tvProperty, tvValues } from "$src/data/tv-hry/games.server";
import { error } from "@sveltejs/kit";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = () => tvProperties.map(({ slug }) => ({ slug }));

const toRef = ({ slug, name }: { slug: string; name: string }) => ({ slug, name });

export const load: PageServerLoad = ({ params }) => {
    const property = tvProperty(params.slug);
    if (!property) {
        error(404, "Property not found");
    }
    const index = tvProperties.indexOf(property);
    return {
        property,
        games: tvGames,
        // A cell for each game; merged cells of the spreadsheet stay merged
        cells: tvValues(tvGames, [property])[0].cells,
        // In the order of the spreadsheet's rows
        previous: index > 0 ? toRef(tvProperties[index - 1]) : undefined,
        next: index < tvProperties.length - 1 ? toRef(tvProperties[index + 1]) : undefined,
    };
};
