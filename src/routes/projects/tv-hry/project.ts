import type { Project } from "$src/types";

// A draft: listed only in dev, elsewhere reachable only by its address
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
    draft: true,
    inMenu: true,
    // TODO: a description, once the project's page says what the project is
};
