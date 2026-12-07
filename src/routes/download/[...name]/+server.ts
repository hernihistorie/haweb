import { error } from "@sveltejs/kit";
import { nasBlobPath } from "#lib/nasFiles.js";
import { nasFile } from "#lib/server/nasFiles.js";
import { serveCoruscantFile } from "#lib/server/coruscant.js";

// The files are on the NAS, not in the build
export const prerender = false;
// File names don't end with a slash
export const trailingSlash = "ignore";

/**
 * A file from src/data/nas-files (see src/lib/nasFiles.ts), under the last part of its name.
 * Only those files: the path on the NAS comes from their .json, not from the request.
 */
export function GET({ params, request }) {
    const file = nasFile(params.name);
    if (!file) error(404, "File not found");

    return serveCoruscantFile(nasBlobPath(file), request, {
        filename: params.name.split("/").at(-1)!,
        contentType: file.type,
    });
}
