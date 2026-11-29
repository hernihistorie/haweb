import { FLAGS, MARKS, type TvFlag, type TvMark } from "$src/data/tv-hry/marks";
import { loc } from "$src/lib/loc";

/** What a mark says, in words: "tóny: 3" */
export function markText([id, count]: TvMark): string {
    // A count on its own is told apart by the column it's in
    if (id === "number" && count) return count;
    const label = loc(MARKS[id]);
    return count ? `${label}: ${count}` : label;
}

export const flagText = (flag: TvFlag): string => loc(FLAGS[flag]);

/** The marks and flags of a value in a sentence, for where they can't be seen */
export function valueText(marks: TvMark[], flags: TvFlag[]): string {
    const text = marks.map(markText).join(", ");
    return flags.length ? `${text} (${flags.map(flagText).join("; ")})` : text;
}
