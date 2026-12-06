export type Sort<K extends string> = { key: K; desc: boolean };

/** How a list can be sorted, and how its sort goes in the `sort` URL parameter */
export interface SortSpec<K extends string> {
    readonly keys: readonly K[];
    readonly default: Sort<K>;
    /** Parses the `sort` URL parameter: the key, prefixed by `-` for descending order */
    parse(value: string | null): Sort<K>;
    format(sort: Sort<K>): string;
    /**
     * The sort after clicking the header of the given key: the other direction if already sorted
     * by it, or else the key's first direction
     */
    toggle(sort: Sort<K>, key: K): Sort<K>;
}

/** The sort keys of a spec */
export type SortKeyOf<S> = S extends SortSpec<infer K> ? K : never;

/**
 * @param descendingFirst Keys first sorted in descending order when their header is clicked,
 *     such as counts, which are most interesting from the highest
 */
export function defineSort<const K extends string>(
    keys: readonly K[],
    defaultSort: Sort<NoInfer<K>>,
    descendingFirst: readonly NoInfer<K>[] = [],
): SortSpec<K> {
    return {
        keys,
        default: defaultSort,
        parse(value) {
            const desc = value?.startsWith("-") ?? false;
            const key = keys.find((key) => key === value?.replace(/^-/, ""));
            return key ? { key, desc } : defaultSort;
        },
        format(sort) {
            return (sort.desc ? "-" : "") + sort.key;
        },
        toggle(sort, key) {
            return { key, desc: sort.key === key ? !sort.desc : descendingFirst.includes(key) };
        },
    };
}

/** Compares two values which may be unknown; unknown ones go last in either direction */
export function compareKnown<T>(
    a: T | null | undefined,
    b: T | null | undefined,
    compare: (a: T, b: T) => number,
    desc: boolean,
): number {
    if (a == null || b == null) return Number(a == null) - Number(b == null);
    return (desc ? -1 : 1) * compare(a, b);
}
