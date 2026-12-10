/**
 * The Pagefind indexes that the search page (src/routes/search) uses.  src/routes/pagefind serves
 * each index at /pagefind/<id>/.
 *
 * scripts/build_site_indexes.ts also imports this module, and Node runs that script directly.
 * Thus, this module can use aliases such as `$src` only to import types.
 */

type Text = { cs: string; en: string };

type SearchIndex = {
    /**
     * The contents of the index:
     * - `pages`: pages of the website, with one index for each language of the website.
     *   scripts/build_site_indexes.ts builds it into a directory in PAGE_SEARCH_INDEXES_DIR.
     * - `collection`: the public items of rhinventory, in Czech.  scripts/build_asset_index.ts
     *   builds it outside of the website's build.
     */
    source: "pages" | "collection";
    /** The label of its checkbox on the search page */
    name: Text;
    /**
     * The word for the pages or items of the index, in the forms that `czechPlural` and
     * `englishPlural` use
     */
    unit: { cs: [string, string, string]; en: [string, string] };
    /** The tag next to the title of each result, if any */
    tag: Text | null;
    /**
     * The search page multiplies the scores of its results by this value, to rank them against the
     * results of the other indexes.
     */
    scoreWeight: number;
};

export const searchIndexes = {
    website: {
        source: "pages",
        name: { cs: "Web", en: "Website" },
        unit: { cs: ["stránka", "stránky", "stránek"], en: ["page", "pages"] },
        tag: null,
        scoreWeight: 1,
    },
    // The issue pages of the magazine catalog that have transcriptions of the cover and the
    // contents.  There are hundreds of them, and their texts name many games.  In the "website"
    // index, they would push the articles about these games down.
    magazines: {
        source: "pages",
        name: { cs: "Časopisy", en: "Magazines" },
        unit: { cs: ["číslo", "čísla", "čísel"], en: ["issue", "issues"] },
        tag: { cs: "Časopis", en: "Magazine" },
        scoreWeight: 0.2,
    },
    // Pages about things that fans made, such as the maps of Bulánci.  There are many of these
    // pages.  If they were in the "website" index, the words that they share, such as "Bulánci",
    // would count for almost nothing.  Their unique words, such as domains that start with
    // "bulanci", would then rank them far above the pages about them.
    "fan-content": {
        source: "pages",
        name: { cs: "Fanouškovský obsah", en: "Fan content" },
        unit: { cs: ["stránka", "stránky", "stránek"], en: ["page", "pages"] },
        tag: { cs: "Fanouškovský obsah", en: "Fan content" },
        scoreWeight: 0.2,
    },
    collection: {
        source: "collection",
        name: { cs: "Sbírka", en: "Collection" },
        unit: { cs: ["předmět", "předměty", "předmětů"], en: ["item", "items"] },
        tag: { cs: "Sbírka", en: "Collection" },
        // Items of the collection have short texts, which score several times higher than pages.
        // We tuned this value on real queries.  With it, pages come first, and the collection stays
        // near the top.
        scoreWeight: 0.2,
    },
} as const satisfies Record<string, SearchIndex>;

export type SearchIndexId = keyof typeof searchIndexes;

export const searchIndexIds = Object.keys(searchIndexes) as SearchIndexId[];

export function isSearchIndexId(id: string): id is SearchIndexId {
    return Object.hasOwn(searchIndexes, id);
}

/** The indexes of pages of the website */
export type PageSearchIndexId = {
    [Id in SearchIndexId]: (typeof searchIndexes)[Id]["source"] extends "pages" ? Id : never;
}[SearchIndexId];

export function isPageSearchIndexId(id: string): id is PageSearchIndexId {
    return isSearchIndexId(id) && searchIndexes[id].source === "pages";
}

/** The index of a page whose page data does not set `searchIndex` */
export const DEFAULT_PAGE_SEARCH_INDEX: PageSearchIndexId = "website";

export const PAGE_SEARCH_INDEXES_DIR = "build/search-index";

/** The page data that puts a page in the "fan-content" index */
export const fanContentPageData = {
    searchIndex: "fan-content",
} as const satisfies App.PageData;
