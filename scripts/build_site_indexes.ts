#!/usr/bin/env node
/**
 * Builds the indexes of the website's pages from the output of `vite build`, so that the indexes
 * do not need a build of their own:
 * - The Pagefind indexes, which src/lib/searchIndexes.ts lists.
 * - The sitemap for search engines, see src/lib/sitemap.ts.
 *
 * The script crawls the built server (see scripts/crawl.ts).  Thus, the indexes also contain the
 * pages that the server renders on demand.
 *
 * The search indexes contain every page that the crawl finds, except for content marked with
 * `data-pagefind-ignore`.  To remove a page from the search, return `hideFromSearch` from its load
 * function.  To put a page in an index other than "website", return `searchIndex` from its load
 * function.
 *
 * The sitemap contains every page that search engines can index.  Thus, it does not contain a
 * page that has `noindex`, or a page whose canonical address is a different address.
 *
 * Usage:
 *   npm run build:site-indexes   (after `vite build`, `npm run build` runs both)
 */

import { readFile, rm, writeFile } from "fs/promises";
import { join } from "path";
import * as pagefind from "pagefind";
import { crawlSite, type Page } from "./crawl.ts";
import {
    DEFAULT_PAGE_SEARCH_INDEX,
    isPageSearchIndexId,
    PAGE_SEARCH_INDEXES_DIR,
    type PageSearchIndexId,
} from "../src/lib/searchIndexes.ts";
import { SITEMAP_PATH } from "../src/lib/sitemap.ts";
import { SITE_URL } from "../src/lib/site.ts";

/** The limit of the sitemap protocol for one file */
const SITEMAP_MAX_URLS = 50_000;

/** Finds the index of a page.  src/routes/+layout.svelte writes it from the `searchIndex` page data. */
function pageSearchIndex({ url, html }: Page): PageSearchIndexId {
    const id = html.match(/<main\s[^>]*?data-search-index="([^"]*)"/)?.[1];
    if (id === undefined) return DEFAULT_PAGE_SEARCH_INDEX;
    if (!isPageSearchIndexId(id)) throw new Error(`${url} is in an unknown search index: ${id}`);
    return id;
}

async function writeSearchIndex(outputPath: string, pages: Page[]) {
    const { index } = await pagefind.createIndex();
    if (!index) throw new Error("Couldn't create a Pagefind index");
    for (const { url, html } of pages) {
        const { errors } = await index.addHTMLFile({ url, content: html });
        if (errors.length) throw new Error(`Couldn't index ${url}: ${errors.join(", ")}`);
    }

    const { errors } = await index.writeFiles({ outputPath });
    if (errors.length) throw new Error(`Couldn't write the index: ${errors.join(", ")}`);
    await writeFile(join(outputPath, "build-info.json"), JSON.stringify({ builtAt: new Date() }));

    const entry = JSON.parse(await readFile(join(outputPath, "pagefind-entry.json"), "utf8"));
    const languages = Object.entries<{ page_count: number }>(entry.languages);
    for (const [language, { page_count }] of languages) {
        console.log(`Indexed ${page_count} pages in ${language} into ${outputPath}`);
    }
}

async function writeSearchIndexes(pages: Page[]) {
    const pagesByIndex = Map.groupBy(pages, pageSearchIndex);
    await rm(PAGE_SEARCH_INDEXES_DIR, { recursive: true, force: true });
    try {
        for (const [id, indexPages] of pagesByIndex) {
            await writeSearchIndex(join(PAGE_SEARCH_INDEXES_DIR, id), indexPages);
        }
    } finally {
        // Otherwise Pagefind's service keeps the process running
        await pagefind.close();
    }
}

function unescapeHtml(text: string): string {
    return text
        .replaceAll("&quot;", '"')
        .replaceAll("&#39;", "'")
        .replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">")
        .replaceAll("&amp;", "&");
}

function escapeXml(text: string): string {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&apos;");
}

/** The attributes of each tag with this name in the <head> of a page */
function headTags(html: string, name: string): Map<string, string>[] {
    const head = html.slice(0, html.indexOf("</head>"));
    const tags = head.matchAll(new RegExp(`<${name}\\s([^>]*)>`, "g"));
    return [...tags].map(
        ([, attributes]) =>
            new Map(
                [...attributes.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [
                    key,
                    unescapeHtml(value),
                ]),
            ),
    );
}

/**
 * The date when the content of a page last changed, if the page has one.  Only posts and
 * interviews have such a date: the date of their publication, or of their translation.
 */
function lastModified(page: Page): string | undefined {
    const meta = headTags(page.html, "meta");
    const content = (property: string) =>
        meta.find((tag) => tag.get("property") === property)?.get("content");
    const date = content("og:article:modified_time") ?? content("og:article:published_time");
    // Without a time, the date needs no time zone
    return date?.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
}

/** The sitemap entry of a page that search engines can index, else null */
function sitemapEntry(page: Page): { loc: string; lastmod?: string } | null {
    const tags = (name: string, attribute: string, value: string) =>
        headTags(page.html, name).filter((tag) => tag.get(attribute) === value);
    if (tags("meta", "name", "robots").some((tag) => tag.get("content")?.includes("noindex"))) {
        return null;
    }
    const canonical = tags("link", "rel", "canonical")[0]?.get("href");
    if (canonical === undefined) {
        // For example, the prerendered pages that only redirect
        console.warn(`Not in the sitemap: ${page.url} has no canonical address`);
        return null;
    }
    if (canonical !== new URL(page.url, SITE_URL).href) {
        console.warn(`Not in the sitemap: ${page.url} has the canonical address ${canonical}`);
        return null;
    }
    return { loc: canonical, lastmod: lastModified(page) };
}

async function writeSitemap(pages: Page[]) {
    const entries = pages
        .map(sitemapEntry)
        .filter((entry) => entry !== null)
        .sort((a, b) => a.loc.localeCompare(b.loc));
    if (entries.length > SITEMAP_MAX_URLS) {
        throw new Error(`The sitemap has ${entries.length} pages, more than one file can contain`);
    }

    const urls = entries.map(({ loc, lastmod }) =>
        lastmod
            ? `<url><loc>${escapeXml(loc)}</loc><lastmod>${lastmod}</lastmod></url>`
            : `<url><loc>${escapeXml(loc)}</loc></url>`,
    );
    await writeFile(
        SITEMAP_PATH,
        [
            `<?xml version="1.0" encoding="UTF-8"?>`,
            `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
            ...urls,
            `</urlset>`,
            "",
        ].join("\n"),
    );
    console.log(`Wrote ${entries.length} pages into ${SITEMAP_PATH}`);
}

const pages = await crawlSite();
console.log(`Crawled ${pages.length} pages`);
await writeSitemap(pages);
await writeSearchIndexes(pages);
