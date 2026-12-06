import { Temporal } from "@js-temporal/polyfill";

import { dev } from "$app/env";
import type { InterviewData } from "$src/types";
import { BUILD_TIME } from "#lib/datetime.js";
import { isInterviewReleased } from "#lib/interviews.js";

// Auto-discover all interviews using Vite's glob import.
const interviewModules = import.meta.glob<{ data: InterviewData }>("./*/interview.ts", {
    eager: true,
});

const allInterviews: InterviewData[] = Object.values(interviewModules).map((module) => module.data);

/** Orders interviews without a date after those with one */
function compareDates(a?: Temporal.PlainDate, b?: Temporal.PlainDate): number {
    if (a && b) return Temporal.PlainDate.compare(a, b);
    return Number(!a) - Number(!b);
}

// The interviews listed on the interviews page. As with projects (see src/data/projects.ts), these
// go by the build time, so an interview shows up with the first deploy after its publication date.
// Until then it's left out, except in dev, where it's marked as WIP.

/** Published interviews, the most recently published first (then the most recently recorded) */
export const publicInterviews: InterviewData[] = allInterviews
    .filter((interview) => interview.status === "published")
    .filter((interview) => dev || isInterviewReleased(interview, BUILD_TIME))
    .sort(
        (a, b) =>
            compareDates(b.interview.publication_date, a.interview.publication_date) ||
            Temporal.PlainDate.compare(b.interview.date, a.interview.date),
    );

/** Interviews not published (yet), the earliest recorded first */
export const unpublishedInterviews: InterviewData[] = allInterviews
    .filter((interview) => interview.status !== "published")
    .sort((a, b) => Temporal.PlainDate.compare(a.interview.date, b.interview.date));

// The published set depends on the current time, so it has to be computed per request.
export function getLatestPublishedInterview(): InterviewData | undefined {
    return allInterviews
        .filter((interview) => interview.interview.publication_date)
        .filter((interview) => isInterviewReleased(interview))
        .sort((a, b) =>
            Temporal.PlainDate.compare(
                b.interview.publication_date!,
                a.interview.publication_date!,
            ),
        )[0];
}
