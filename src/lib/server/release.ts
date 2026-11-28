import { isProjectReleased } from "#lib/projects.js";
import type { Project } from "$src/types";

/**
 * Page data for the pages of a project with a release date: until then, they're left out of
 * the search index and production builds mark them as a draft (see `hideFromSearch` and
 * `unreleased` in src/routes/+layout.svelte).  Both go by the build time, so they change with
 * the first deploy after the release.
 */
export function releaseData(project: Project): App.PageData {
    const unreleased = !isProjectReleased(project);
    return { hideFromSearch: unreleased, unreleased: unreleased ? "project" : undefined };
}
