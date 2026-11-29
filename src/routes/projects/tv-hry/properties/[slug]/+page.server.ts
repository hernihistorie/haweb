import { tvGames, tvProperties, tvProperty } from "$src/data/tv-hry/games.server";
import { tvMarkedValues } from "$src/data/tv-hry/matrix.server";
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
    const [values] = tvMarkedValues(tvGames, [property]);
    return {
        property,
        games: tvGames,
        // A cell for each game; merged cells of the spreadsheet stay merged
        cells: values.cells,
        // What the value of each game is abridged into, where the comparison has the property
        marks: values.marks,
        // In the order the properties are listed in, by their category
        previous: index > 0 ? toRef(tvProperties[index - 1]) : undefined,
        next: index < tvProperties.length - 1 ? toRef(tvProperties[index + 1]) : undefined,
    };
};
