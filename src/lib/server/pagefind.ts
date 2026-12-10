import { readFile } from "fs/promises";
import { extname, join, resolve, sep } from "path";
import { error } from "@sveltejs/kit";
import { PAGE_SEARCH_INDEXES_DIR, searchIndexes, type SearchIndexId } from "#lib/searchIndexes.js";

const CONTENT_TYPES: Record<string, string> = {
    ".js": "text/javascript",
    ".json": "application/json",
    ".css": "text/css",
};

/** Files named after a hash of their contents, the rest changes with every build */
const IMMUTABLE_EXTENSIONS = [".pf_fragment", ".pf_index", ".pf_meta"];

/**
 * Returns the directory of a search index.  No index can be a static file, for these reasons:
 * - scripts/build_site_indexes.ts builds the indexes of pages after `vite build`.  The server
 *   of `vite build` serves only the static files that existed during its build.
 * - scripts/build_asset_index.ts builds the index of the collection outside of the deployed
 *   image.
 */
function searchIndexDir(id: SearchIndexId): string {
    if (searchIndexes[id].source === "pages") return join(PAGE_SEARCH_INDEXES_DIR, id);
    return join(process.env.ASSET_INDEX_DIR || "asset-index", "current");
}

/**
 * Serves a file of a search index.  A route that uses this function needs
 * `trailingSlash = "ignore"`, because the index refers to its files by their exact names.
 */
export async function servePagefindFile(index: SearchIndexId, file: string): Promise<Response> {
    const root = resolve(searchIndexDir(index));
    const path = resolve(root, file);
    if (!path.startsWith(root + sep)) error(404);

    const contents = await readFile(path).catch(() => error(404));
    const extension = extname(path);
    return new Response(contents, {
        headers: {
            "Content-Type": CONTENT_TYPES[extension] ?? "application/octet-stream",
            "Cache-Control": IMMUTABLE_EXTENSIONS.includes(extension)
                ? "public, max-age=31536000, immutable"
                : "no-cache",
        },
    });
}
