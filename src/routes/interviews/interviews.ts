import { Temporal } from "@js-temporal/polyfill";

import { dev } from "$app/env";
import type { InterviewData } from "$src/types";
import { BUILD_TIME } from "#lib/datetime.js";
import { isInterviewReleased, isInterviewShown } from "#lib/interviews.js";

// Auto-discover all interviews using Vite's glob import.
const interviewModules = import.meta.glob<{ data: InterviewData }>("./*/interview.ts", {
    eager: true,
});

const allInterviews: InterviewData[] = Object.values(interviewModules).map((module) => module.data);

/**
 * The interviews listed on the interviews page: the unpublished ones, and the published ones
 * whose publication date had come when the site was built. As with projects (see
 * src/data/projects.ts), this goes by the build time, so an interview shows up with the first
 * deploy after its publication date. Until then it's left out, except in dev, where it's marked
 * as WIP. Hidden interviews are listed only in dev, also marked as WIP.
 */
export const listedInterviews: InterviewData[] = allInterviews.filter(
    (interview) =>
        isInterviewShown(interview) &&
        (interview.status !== "published" || dev || isInterviewReleased(interview, BUILD_TIME)),
);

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
