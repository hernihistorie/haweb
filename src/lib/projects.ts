import type { Temporal } from "@js-temporal/polyfill";
import { BUILD_TIME, isDateInPast } from "#lib/datetime.js";
import type { Project } from "$src/types";

/**
 * Whether a project is publicly visible: it isn't a draft, and it has no release date or the date
 * has passed by `now`
 */
export function isProjectReleased(
    project: Pick<Project, "releaseDate" | "draft">,
    now?: Temporal.PlainDateTime,
): boolean {
    return !project.draft && (!project.releaseDate || isDateInPast(project.releaseDate, now));
}

/**
 * Whether a project wasn't released yet when the site was built, so it's marked as WIP. Outside
 * dev, such projects are left out of the listings, but their pages are up.
 */
export function isProjectWip(project: Pick<Project, "releaseDate" | "draft">): boolean {
    return !isProjectReleased(project, BUILD_TIME);
}
