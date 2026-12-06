const collator = new Intl.Collator("cs");

/** Compares strings alphabetically, in Czech order */
export function compareStrings(a: string, b: string): number {
    return collator.compare(a, b);
}

/** Lowercase and without diacritics, for searching */
export function normalizeForSearch(value: string): string {
    return value
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase();
}

/** The words of a search, normalized */
export function searchTerms(query: string): string[] {
    return normalizeForSearch(query).split(/\s+/).filter(Boolean);
}

/** Searchable text from the given fields, normalized, without HTML tags such as <i> */
export function searchText(fields: (string | null | undefined)[]): string {
    return normalizeForSearch(
        fields
            .filter(Boolean)
            .join("\n")
            .replace(/<\/?[a-z][^>]*>/gi, ""),
    );
}

/** Whether a text from `searchText` contains all the search terms */
export function matchesSearch(text: string, terms: string[]): boolean {
    return terms.every((term) => text.includes(term));
}
