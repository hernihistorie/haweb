import { error } from "@sveltejs/kit";
import type { PageLoad } from "./$types";
import { MAGDB_BASE_URL, yearUrlSegment, type MagazineDetail } from "$src/lib/magdb";

export const load: PageLoad = async ({ data, fetch, params }) => {
    const response = await fetch(
        `${MAGDB_BASE_URL}/catalog/magazine-detail/${params.magazine_id}.json`,
    );
    const detail = (await response.json()) as MagazineDetail;

    // The group in `issues_by_year` whose issues the page shows.  A magazine with one group
    // shows it also on the page without a year.
    const years = Object.keys(detail.issues_by_year ?? {});
    let displayedYear = years.length === 1 ? years[0] : null;
    if (params.year !== undefined) {
        displayedYear = years.find((year) => yearUrlSegment(year) === params.year) ?? null;
        if (displayedYear === null) error(404, "Year not found");
    }

    return {
        ...detail,
        displayedYear,
        transcriptionIssueIds: data.transcriptionIssueIds,
        colophons: data.colophons,
        // The search index of magazines has the issues.  In the search of the website, the
        // year pages would only repeat their details.
        hideFromSearch: params.year !== undefined,
    };
};
