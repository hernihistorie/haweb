import { Temporal } from "@js-temporal/polyfill";

import type { Publication } from "$src/types";

// Auto-discover all publications using Vite's glob import.
// Each publication lives in its own directory, e.g. `./hrani-sdileni-vzpominani/publication.ts`.
// Pages showing a particular publication import it directly.
const publicationModules = import.meta.glob<{ default: Publication }>("./*/publication.ts", {
    eager: true,
});

/** All publications, newest first */
export const publications: Publication[] = Object.entries(publicationModules)
    .map(([path, module]) => {
        const publication = module.default;
        const directory = path.split("/")[1];
        if (directory !== publication.slug) {
            throw new Error(
                `Publication ${path} has slug "${publication.slug}" but is in ${directory}/`,
            );
        }
        return publication;
    })
    .sort((a, b) => Temporal.PlainDate.compare(b.date, a.date));

export function getAuthorPublications(authorSlug: string): Publication[] {
    return publications.filter((publication) =>
        publication.authors.some((author) => author.slug === authorSlug),
    );
}
