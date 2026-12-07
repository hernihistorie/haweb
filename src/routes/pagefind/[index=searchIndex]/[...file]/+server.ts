import { servePagefindFile } from "#lib/server/pagefind.js";

export const prerender = false;
export const trailingSlash = "ignore";

/** Serves the search indexes of src/lib/searchIndexes.ts */
export function GET({ params }) {
    return servePagefindFile(params.index, params.file);
}
