/**
 * The categories of the properties of TV games, which they're listed under wherever there are
 * several of them. The spreadsheet has none: they're how the comparison of all games puts its
 * columns together (see classify.ts, which says what belongs where).
 */
export const PROPERTY_GROUPS = {
    device: { cs: "Přístroj", en: "The device" },
    play: { cs: "Hra očima hráče", en: "The game as played" },
    circuit: { cs: "Technické řešení", en: "The circuit" },
    errors: { cs: "Chyby", en: "Errors" },
    // What's told in whole sentences, so the comparison of all games has no column for it
    notes: { cs: "Poznámky a zdroje", en: "Notes and sources" },
} as const satisfies Record<string, { cs: string; en: string }>;

export type TvPropertyGroup = keyof typeof PROPERTY_GROUPS;

/** The order the categories are listed in */
export const PROPERTY_GROUP_ORDER = Object.keys(PROPERTY_GROUPS) as TvPropertyGroup[];

/** The category of the properties which the comparison of all games leaves out */
export const UNCOMPARED_GROUP: TvPropertyGroup = "notes";

/**
 * Items listed by the category of their property, which they're already ordered by. Each
 * category says where its items start among all of them.
 */
export function byGroup<T>(
    items: T[],
    groupOf: (item: T) => TvPropertyGroup,
): { group: TvPropertyGroup; items: T[]; start: number }[] {
    const groups: { group: TvPropertyGroup; items: T[]; start: number }[] = [];
    items.forEach((item, i) => {
        const group = groupOf(item);
        const last = groups.at(-1);
        if (last?.group === group) last.items.push(item);
        else groups.push({ group, items: [item], start: i });
    });
    return groups;
}
