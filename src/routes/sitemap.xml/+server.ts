import { readFile } from "fs/promises";
import { error } from "@sveltejs/kit";
import { SITEMAP_PATH } from "#lib/sitemap.js";
import { baseLocale, getLocale } from "#lib/paraglide/runtime.js";
import type { RequestHandler } from "./$types";

export const prerender = false;

/** Serves the sitemap of src/lib/sitemap.ts.  One sitemap lists the pages in all languages. */
export const GET: RequestHandler = async () => {
    if (getLocale() !== baseLocale) error(404);
    const contents = await readFile(SITEMAP_PATH).catch(() => error(404));
    return new Response(contents, {
        headers: { "Content-Type": "application/xml", "Cache-Control": "no-cache" },
    });
};
