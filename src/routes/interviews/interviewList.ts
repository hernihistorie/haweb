import { Temporal } from "@js-temporal/polyfill";
import { compareStrings } from "$src/lib/list/search";
import { compareKnown, defineSort, type Sort, type SortKeyOf } from "$src/lib/list/sort";
import { czechPlural, englishPlural } from "$src/lib/loc";
import type { InterviewData, LocalizedString, Person } from "$src/types";

export const interviewSort = defineSort(
    ["published", "recorded", "length", "name"],
    { key: "published", desc: true },
    ["length"],
);
export type InterviewSortKey = SortKeyOf<typeof interviewSort>;

/** The publication date of a published interview */
const publishedDate = (interview: InterviewData): Temporal.PlainDate | undefined =>
    interview.status === "published" ? interview.interview.publication_date : undefined;

/** The interview's length in seconds, from e.g. "1:46:51" or "00:20:57" */
export function lengthSeconds(interview: InterviewData): number | undefined {
    const parts = interview.interview.length?.split(":").map(Number);
    if (!parts?.length || parts.some(Number.isNaN)) return undefined;
    return parts.reduce((total, part) => total * 60 + part, 0);
}

/** A length in seconds as "h:mm:ss", e.g. "0:20:57" */
export function formatLength(seconds: number): string {
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${Math.floor(seconds / 3600)}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
}

/** The person's name, surname first */
const sortName = (person: Person): string =>
    person.sort_name ?? person.name.replace(/^(.*)\s+(\S+)$/, "$2 $1");

/**
 * Compares interviews by the given sort. Unpublished interviews go after the published ones, by
 * when they were recorded, oldest first. Published interviews of the same day go by when they
 * were recorded, newest first.
 */
export function compareInterviews(
    a: InterviewData,
    b: InterviewData,
    sort: Sort<InterviewSortKey>,
): number {
    const direction = sort.desc ? -1 : 1;
    const byRecorded = Temporal.PlainDate.compare(a.interview.date, b.interview.date);
    const byName = compareStrings(sortName(a.narrator), sortName(b.narrator));
    switch (sort.key) {
        case "published": {
            const date = publishedDate(a);
            return (
                compareKnown(date, publishedDate(b), Temporal.PlainDate.compare, sort.desc) ||
                (date ? -byRecorded : byRecorded) ||
                byName
            );
        }
        case "recorded":
            return direction * byRecorded || byName;
        case "length":
            return (
                compareKnown(lengthSeconds(a), lengthSeconds(b), (x, y) => x - y, sort.desc) ||
                byName
            );
        case "name":
            return direction * byName;
    }
}

export const interviewCountLabel = (count: number): LocalizedString => ({
    cs: `${count} ${czechPlural(count, "rozhovor", "rozhovory", "rozhovorů")}`,
    en: `${count} ${englishPlural(count, "interview", "interviews")}`,
});
