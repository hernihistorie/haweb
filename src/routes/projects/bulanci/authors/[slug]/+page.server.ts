import {
    bulanciAuthors,
    bulanciAuthorsBySlug,
    bulanciMapsByAuthor,
} from "$src/data/bulanci/authors.server";
import { error } from "@sveltejs/kit";
import type { EntryGenerator, PageServerLoad } from "./$types";
import { fanContentPageData } from "$src/lib/searchIndexes";

export const entries: EntryGenerator = () => bulanciAuthors.map(({ slug }) => ({ slug }));

export const load: PageServerLoad = async ({ params }) => {
    const author = bulanciAuthorsBySlug[params.slug];
    if (!author) {
        error(404, "Author not found");
    }
    return {
        ...fanContentPageData,
        author,
        maps: bulanciMapsByAuthor[author.name] ?? [],
    };
};
