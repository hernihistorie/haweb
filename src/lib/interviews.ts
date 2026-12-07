import type { Temporal } from "@js-temporal/polyfill";
import { error } from "@sveltejs/kit";
import { dev } from "$app/env";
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
 * Whether an interview is marked as WIP. This is true for a hidden interview. It is also true for
 * a published interview whose publication date did not come before the site build. Outside dev,
 * such interviews are not in the listing.
 */
export function isInterviewWip(interview: Pick<InterviewData, "status" | "interview">): boolean {
    return (
        interview.status === "hidden" ||
        (interview.status === "published" && !isInterviewReleased(interview, BUILD_TIME))
    );
}

/** Whether this version of the site shows the interview. Only dev shows a hidden interview. */
export function isInterviewShown(interview: Pick<InterviewData, "status">): boolean {
    return dev || interview.status !== "hidden";
}

/** Page load for an interview page. It gives 404 if this version of the site hides the interview. */
export function interviewPageLoad(interview: Pick<InterviewData, "status">): void {
    if (!isInterviewShown(interview)) error(404);
}
