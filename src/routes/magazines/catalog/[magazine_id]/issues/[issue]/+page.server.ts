import { error } from "@sveltejs/kit";
import type { RenderedMagazineTranscription } from "$src/data/magazineTranscriptions/model/transcription";
import { renderTranscription } from "$src/data/magazineTranscriptions/render.server";
import { transcriptionOf } from "$src/data/magazineTranscriptions/transcriptions.server";
import { issueUrlSegment, magdbFileId, type MagazineIssue } from "$src/lib/magdb";
import { fetchCatalog, fetchMagazineDetail } from "$src/lib/server/magdb";
import type { EntryGenerator, PageServerLoad } from "./$types";

/**
 * The catalog crawler finds only the issues of the year that a magazine page shows,
 * so list all issues of all magazines here.
 */
export const entries: EntryGenerator = async () => {
    const catalog = await fetchCatalog();
    const details = await Promise.all(
        catalog.magazines.map((magazine) => fetchMagazineDetail(magazine.slug ?? magazine.id)),
    );
    return details.flatMap((detail) => {
        const magazineId = String(detail.magazine.slug ?? detail.magazine.id);
        const segments = new Set<string>();
        return Object.values(detail.issues_by_year ?? {}).flatMap((issues) =>
            issues.map((issue) => {
                const segment = issueUrlSegment(issue);
                if (segments.has(segment)) {
                    throw new Error(
                        `Magazine ${magazineId} has two issues with the URL segment "${segment}". ` +
                            "Change the issue number or title in MagDB, or change issueUrlSegment().",
                    );
                }
                segments.add(segment);
                return { magazine_id: magazineId, issue: segment };
            }),
        );
    });
};

export const load: PageServerLoad = async ({ params }) => {
    const detail = await fetchMagazineDetail(params.magazine_id);
    const isThisIssue = (issue: MagazineIssue) => issueUrlSegment(issue) === params.issue;
    // The year as in `issues_by_year`, for the link back to the magazine page
    let year: string | null = null;
    for (const [issuesYear, issues] of Object.entries(detail.issues_by_year ?? {})) {
        if (issues.some(isThisIssue)) {
            year = issuesYear;
        }
    }
    const issue = year && detail.issues_by_year?.[year].find(isThisIssue);
    if (!issue) {
        error(404, "Issue not found");
    }

    /** Transcriptions of this issue's scans, by MagDB file id */
    const transcriptions: Record<number, RenderedMagazineTranscription> = {};
    for (const version of issue.versions) {
        for (const file of [...version.cover_pages, ...version.index_pages]) {
            const transcription = transcriptionOf(file);
            if (transcription) {
                const { body, path: _path, colophon: _colophon, ...rest } = transcription;
                transcriptions[magdbFileId(file)!] = { ...rest, html: renderTranscription(body) };
            }
        }
    }

    // The neighbouring issues, in the order of the catalog: by year, then "Speciály"
    const allIssues = Object.values(detail.issues_by_year ?? {}).flat();
    const index = allIssues.findIndex((other) => other.id === issue.id);
    const summarize = (other: MagazineIssue | undefined) =>
        other && {
            id: other.id,
            current_magazine_name: other.current_magazine_name,
            calendar_id: other.calendar_id,
            issue_number: other.issue_number,
            issue_title: other.issue_title,
        };

    const { magazine } = detail;
    return {
        magazine: {
            id: magazine.id,
            slug: magazine.slug,
            title: magazine.title,
            url_issue_scan_template: magazine.url_issue_scan_template,
            logos: magazine.logos,
        },
        year,
        issue,
        transcriptions,
        searchIndex: "magazines" as const,
        // Only the transcriptions make an issue page worth finding
        hideFromSearch: Object.keys(transcriptions).length === 0,
        previous: summarize(allIssues[index - 1]),
        next: summarize(allIssues[index + 1]),
    };
};
