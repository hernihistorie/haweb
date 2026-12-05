import { releaseData } from "#lib/server/release.js";
import { projectTvGames } from "./project";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = () => releaseData(projectTvGames);
