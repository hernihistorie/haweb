import { isProjectReleased } from "#lib/projects.js";
import type { Project } from "$src/types";

/**
 * Page data for the pages of a project with a release date or a draft: until it's released, they're
 * left out of the search index. This goes by the build time, so it changes with the first deploy
 * after the release. (The project's menu marks it as WIP meanwhile, see `ProjectMenu`.)
 */
export function releaseData(project: Project): App.PageData {
    return { hideFromSearch: !isProjectReleased(project) };
}
