import type { Temporal } from "@js-temporal/polyfill";
import { BUILD_TIME, isDateInPast } from "#lib/datetime.js";
import type { InterviewData } from "$src/types";

/**
 * Whether an interview is publicly available: it's marked as published, and it has no publication
 * date or the date has passed by `now`
 */
export function isInterviewReleased(
    interview: Pick<InterviewData, "status" | "interview">,
    now?: Temporal.PlainDateTime,
): boolean {
    const date = interview.interview.publication_date;
    return interview.status === "published" && (!date || isDateInPast(date, now));
}

/**
 * Whether an interview is marked as published but its publication date hadn't come yet when the
 * site was built, so it's marked as WIP. Outside dev, such interviews are left out of the listing.
 */
export function isInterviewWip(interview: Pick<InterviewData, "status" | "interview">): boolean {
    return interview.status === "published" && !isInterviewReleased(interview, BUILD_TIME);
}
