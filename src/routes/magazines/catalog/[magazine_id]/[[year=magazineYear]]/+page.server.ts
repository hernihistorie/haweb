import { magazineColophons } from "$src/data/magazineTranscriptions/colophons.server";
import { magazineTranscriptions } from "$src/data/magazineTranscriptions/transcriptions.server";
import { fetchMagazineDetail } from "$src/lib/server/magdb";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
    // The page without a year shows the summary of the magazine, with its colophons
    const detail = params.year === undefined ? await fetchMagazineDetail(params.magazine_id) : null;
    return {
        /**
         * For each scan of this magazine that has a transcription: MagDB file id → issue id.
         * The transcriptions identify the magazine by its slug. A page that has the
         * magazine id in its URL gets an empty map.
         */
        transcriptionIssueIds: new Map(
            [...magazineTranscriptions.values()]
                .filter((transcription) => transcription.magazineSlug === params.magazine_id)
                .map((transcription) => [transcription.fileId, transcription.issueId]),
        ),
        colophons: detail && magazineColophons(Object.values(detail.issues_by_year ?? {}).flat()),
    };
};
