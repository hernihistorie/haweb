import type { OdsCell, OdsRun } from "$src/lib/vite/odsSheet";

/** A stretch of text with the same formatting, as it was written in the spreadsheet */
export type RichRun = {
    text: string;
    bold?: true;
    italic?: true;
    underline?: true;
    /** Written in a smaller font than the text around it */
    small?: true;
    /** Written in grey */
    muted?: true;
    /** Any other text colour of the spreadsheet, e.g. "#2e7d32" */
    color?: string;
    href?: string;
};

export type RichText = RichRun[];

/** The spreadsheet's text is 10pt; smaller sizes set asides apart from it */
const SMALL_FONT_SIZE = 8;

const URL = /https?:\/\/[^\s()]+[^\s().,;]/g;

function isGrey(color: string): boolean {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    return Math.max(r, g, b) - Math.min(r, g, b) < 16;
}

function toRichRun({ text, bold, italic, underline, color, size, href }: OdsRun): RichRun {
    const run: RichRun = { text };
    if (bold) run.bold = true;
    if (italic) run.italic = true;
    if (underline) run.underline = true;
    if (size !== undefined && size <= SMALL_FONT_SIZE) run.small = true;
    if (color && isGrey(color)) run.muted = true;
    else if (color) run.color = color;
    if (href) run.href = href;
    return run;
}

/** Makes links of the URLs that are written out in the text */
function linkUrls(run: RichRun): RichRun[] {
    if (run.href) return [run];
    const runs: RichRun[] = [];
    let end = 0;
    for (const match of run.text.matchAll(URL)) {
        if (match.index > end) runs.push({ ...run, text: run.text.slice(end, match.index) });
        runs.push({ ...run, text: match[0], href: match[0] });
        end = match.index + match[0].length;
    }
    if (end < run.text.length) runs.push({ ...run, text: run.text.slice(end) });
    return runs;
}

export function toRichText(cell: OdsCell): RichText {
    const runs = cell.runs.map(toRichRun).flatMap(linkUrls);
    // Spaces around the text of a cell don't show in the spreadsheet
    if (runs.length) {
        runs[0] = { ...runs[0], text: runs[0].text.trimStart() };
        const last = runs.length - 1;
        runs[last] = { ...runs[last], text: runs[last].text.trimEnd() };
    }
    return runs.filter((run) => run.text);
}

export const plainText = (text: RichText): string =>
    text
        .map((run) => run.text)
        .join("")
        .replace(/\s+/g, " ")
        .trim();
