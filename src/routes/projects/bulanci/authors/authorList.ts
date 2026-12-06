import type { BulanciAuthor } from "$src/data/bulanci/authors.server";
import { bulanciSlug } from "$src/data/bulanci/slug";
import { compareStrings } from "$src/lib/list/search";
import { defineSort, type Sort, type SortKeyOf } from "$src/lib/list/sort";
import { czechPlural, englishPlural } from "$src/lib/loc";
import { localizeHref } from "$src/lib/paraglide/runtime";
import type { LocalizedString } from "$src/types";

export const AUTHORS_PATH = "/projects/bulanci/authors";

/** Localized link to the page of an author or a clan, by their canonical name */
export const authorHref = (name: string): string =>
    localizeHref(`${AUTHORS_PATH}/${bulanciSlug(name)}/`);

export const authorSort = defineSort(["maps", "name"], { key: "maps", desc: true }, ["maps"]);
export type AuthorSortKey = SortKeyOf<typeof authorSort>;

/**
 * Compares authors by the given sort. Authors with as many maps are ordered by how widespread
 * their maps were, which isn't shown, but puts the better-known authors first.
 */
export function compareAuthors(
    a: BulanciAuthor,
    b: BulanciAuthor,
    sort: Sort<AuthorSortKey>,
): number {
    const direction = sort.desc ? -1 : 1;
    const byName = compareStrings(a.name, b.name);
    switch (sort.key) {
        case "maps":
            return (
                direction * (a.mapCount - b.mapCount) || direction * (a.reach - b.reach) || byName
            );
        case "name":
            return direction * byName;
    }
}

/** e.g. "2007–2010", or "" if no map is dated */
export function formatYears(years: number[]): string {
    if (!years.length) return "";
    const first = years[0];
    const last = years[years.length - 1];
    return first === last ? String(first) : `${first}–${last}`;
}

export const mapCountLabel = (count: number): LocalizedString => ({
    cs: `${count} ${czechPlural(count, "mapa", "mapy", "map")}`,
    en: `${count} ${englishPlural(count, "map", "maps")}`,
});

export const webCountLabel = (count: number): LocalizedString => ({
    cs: `${count} ${czechPlural(count, "web", "weby", "webů")}`,
    en: `${count} ${englishPlural(count, "website", "websites")}`,
});

/** Escapes the text as HTML, except for the few tags descriptions use: <i> and <br> */
export const formatInlineHtml = (text: string): string =>
    text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replace(/&lt;(\/?i|br\s*\/?)&gt;/gi, "<$1>");
