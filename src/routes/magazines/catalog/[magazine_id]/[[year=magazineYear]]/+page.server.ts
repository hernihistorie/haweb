import { magazineTranscriptions } from "$src/data/magazineTranscriptions/transcriptions.server";
import type { PageServerLoad } from "./$types";

/**
 * For each scan of this magazine that has a transcription: MagDB file id → issue id.
 * The transcriptions identify the magazine by its slug. A page that has the
 * magazine id in its URL gets an empty map.
 */
export const load: PageServerLoad = ({ params }) => ({
    transcriptionIssueIds: new Map(
        [...magazineTranscriptions.values()]
            .filter((transcription) => transcription.magazineSlug === params.magazine_id)
            .map((transcription) => [transcription.fileId, transcription.issueId]),
    ),
});
