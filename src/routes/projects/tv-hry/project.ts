import type { Project } from "$src/types";

// Not listed in src/data/projects.ts yet: the project is a draft, reachable only by its address
export const projectTvGames: Project = {
    name: {
        cs: "TV hry",
        en: "TV Games",
    },
    fullname: {
        cs: "Projekt TV hry",
        en: "Project TV Games",
    },
    type: "project",
    url: "/projects/tv-hry/",
    // TODO: a description, once the project's page says what the project is
};
