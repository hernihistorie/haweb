import { FLAG_ORDER, type MarkId, type TvFlag, type TvMark } from "$src/data/tv-hry/marks";

/** A mark in the legend of a property, with the number of games which have it */
export type LegendMark = {
    id: MarkId;
    games: number;
    /** Whether a value has the mark with a number, which says how many of the thing there are */
    counted: boolean;
};

/** The values of a property's games, as abridged into marks; `null` where a game has none */
type Abridged = { marks: TvMark[]; flags: TvFlag[] } | null | undefined;

/** The marks which a property's values are abridged into, the most common first */
export function legendMarks(values: Abridged[]): LegendMark[] {
    const marks = new Map<MarkId, LegendMark>();
    for (const value of values) {
        // A game counts once for a mark, however many times it's in the value
        const ids = new Map(value?.marks.map(([id, count]) => [id, !!count]));
        for (const [id, counted] of ids) {
            const mark = marks.get(id) ?? { id, games: 0, counted: false };
            marks.set(id, { id, games: mark.games + 1, counted: mark.counted || counted });
        }
    }
    return [...marks.values()].sort((a, b) => b.games - a.games);
}

/** The flags found in a property's values, in the order of the legend */
export const legendFlags = (values: Abridged[]): TvFlag[] =>
    FLAG_ORDER.filter((flag) => values.some((value) => value?.flags.includes(flag)));

export const hasMark = (value: Abridged, id: MarkId): boolean =>
    !!value?.marks.some((mark) => mark[0] === id);
