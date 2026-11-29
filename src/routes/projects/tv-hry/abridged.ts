import type { TvAbridged } from "$src/data/tv-hry/matrix.server";
import type { MarkId } from "$src/data/tv-hry/marks";

/**
 * The marks shown above a value's text. A cell merged across several properties in the
 * spreadsheet has a line for each of them, where they're abridged differently.
 */
export type AbridgedLine = TvAbridged & { property?: { slug: string; name: string } };

/** A lone dash above "není", or a number above the same number, would say nothing new */
const SAYS_THE_SAME: MarkId[] = ["none", "na", "number"];

const tellsMore = ({ marks, flags, from }: TvAbridged): boolean =>
    !!from || flags.length > 0 || marks.some(([id]) => !SAYS_THE_SAME.includes(id));

/** The lines of a value's cell, from what it's abridged into for each property it's in */
export function abridgedLines(
    properties: { property: { slug: string; name: string }; abridged?: TvAbridged | null }[],
): AbridgedLine[] {
    const known = properties.flatMap(({ property, abridged }) =>
        abridged ? [{ ...abridged, property }] : [],
    );
    const same = known.every(
        ({ marks, flags }) =>
            JSON.stringify([marks, flags]) === JSON.stringify([known[0].marks, known[0].flags]),
    );
    const lines: AbridgedLine[] = same
        ? known.slice(0, 1).map((line) => ({ ...line, property: undefined }))
        : known;
    return lines.filter(tellsMore);
}

/** What kind of solution a value is, whatever its counts and flags: the key to group games by */
export const solutionKey = (abridged: TvAbridged): string =>
    abridged.marks.map(([id]) => id).join("+");

/** Solutions come before what says there's none, or that it isn't known */
const LAST: MarkId[] = ["other", "unknown", "unclassified", "none", "na"];

export const solutionRank = (abridged: TvAbridged): number =>
    Math.max(...abridged.marks.map(([id]) => LAST.indexOf(id)));
