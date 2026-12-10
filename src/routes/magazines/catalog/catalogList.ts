import type { CatalogMagazine } from "$src/lib/magdb";
import { compareStrings } from "$src/lib/list/search";
import { compareKnown, defineSort, type Sort, type SortKeyOf } from "$src/lib/list/sort";
import { czechPlural, englishPlural } from "$src/lib/loc";
import type { LocalizedString } from "$src/types";

export const catalogSort = defineSort(
    ["title", "years", "issues", "have"],
    { key: "title", desc: false },
    ["issues", "have"],
);
export type CatalogSortKey = SortKeyOf<typeof catalogSort>;

/** The years of the magazine's issues, e.g. "1991–2000", or one year */
export function yearRange(magazine: CatalogMagazine): string | undefined {
    const { first_year: first, last_year: last } = magazine;
    if (first == null || last == null) return undefined;
    return first === last ? String(first) : `${first}–${last}`;
}

/** Compares magazines by the given sort. Magazines without the value go last. */
export function compareMagazines(
    a: CatalogMagazine,
    b: CatalogMagazine,
    sort: Sort<CatalogSortKey>,
): number {
    const byTitle = compareStrings(a.title, b.title);
    const compareNumbers = (x: number, y: number) => x - y;
    switch (sort.key) {
        case "title":
            return (sort.desc ? -1 : 1) * byTitle;
        case "years":
            return (
                compareKnown(a.first_year, b.first_year, compareNumbers, sort.desc) ||
                compareKnown(a.last_year, b.last_year, compareNumbers, sort.desc) ||
                byTitle
            );
        case "issues":
            return compareKnown(a.issue_count, b.issue_count, compareNumbers, sort.desc) || byTitle;
        case "have":
            return compareKnown(a.have_count, b.have_count, compareNumbers, sort.desc) || byTitle;
    }
}

export const magazineCountLabel = (count: number): LocalizedString => ({
    cs: `${count} ${czechPlural(count, "časopis", "časopisy", "časopisů")}`,
    en: `${count} ${englishPlural(count, "magazine", "magazines")}`,
});
