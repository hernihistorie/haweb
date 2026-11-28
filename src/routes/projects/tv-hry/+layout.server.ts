import type { LayoutServerLoad } from "./$types";

// The project is a draft which nothing links to yet, so it's also kept out of the search index
export const load: LayoutServerLoad = () => ({ hideFromSearch: true, unreleased: "project" });
