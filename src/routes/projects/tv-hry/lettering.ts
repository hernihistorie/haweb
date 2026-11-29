/**
 * Letters and digits drawn the way Lucide draws its icons: with a single line as thick as theirs,
 * on a grid as tall as theirs. They make the marks which engineers know by an abbreviation
 * ("TTL", "555") look like the icons beside them (see markLooks.ts).
 *
 * A glyph is 16 high (from 4 to 20 of the icon's 24) and starts at x = 0.
 */
const GLYPHS: Record<string, { width: number; paths: string[] }> = {
    C: { width: 8, paths: ["M8 8a4 4 0 0 0-8 0v8a4 4 0 0 0 8 0"] },
    L: { width: 7, paths: ["M0 4v16h7"] },
    M: { width: 9, paths: ["M0 20V4l4.5 8L9 4v16"] },
    O: { width: 8, paths: ["M0 8a4 4 0 0 1 8 0v8a4 4 0 0 1-8 0z"] },
    R: { width: 8, paths: ["M0 20V4h4a4 4 0 0 1 0 8H0", "m4 12 4 8"] },
    S: { width: 8, paths: ["M8 8a4 4 0 0 0-4-4 4 4 0 0 0 0 8 4 4 0 0 1 0 8 4 4 0 0 1-4-4"] },
    T: { width: 8, paths: ["M0 4h8", "M4 4v16"] },
    "1": { width: 4, paths: ["M0 7.5 4 4v16"] },
    "2": { width: 8, paths: ["M0 8a4 4 0 0 1 8 0c0 3.5-3 6-8 12h8"] },
    "3": { width: 8, paths: ["M0 4h8l-4.5 6.5a4.75 4.75 0 1 1-3.5 8"] },
    "4": { width: 8, paths: ["M6 20V4L0 15h8"] },
    "5": { width: 8, paths: ["M7.5 4h-6L0 11h3.5a4.5 4.5 0 0 1 0 9H0"] },
    "7": { width: 8, paths: ["M0 4h8L3 20"] },
    "×": { width: 6, paths: ["m0 9 6 6", "m6 9-6 6"] },
};

/** Between glyphs, which leaves a line's width of room between their lines */
const GAP = 3;
/** Around the glyphs, as much as Lucide leaves around its icons */
const MARGIN = 2;
const SQUARE = 24;

export type Lettering = {
    /** Of the drawing, whose height is that of an icon: a square, or as much as the text takes */
    width: number;
    glyphs: { x: number; paths: string[] }[];
};

/** Lays out a text of the glyphs above: "TTL", "74121", "3×5" */
export function letter(text: string): Lettering {
    const glyphs = [...text].map((char) => {
        const glyph = GLYPHS[char];
        if (!glyph) throw new Error(`The lettering of the TV games' marks has no "${char}"`);
        return glyph;
    });
    const content = glyphs.reduce((sum, { width }) => sum + width, GAP * (glyphs.length - 1));
    const width = Math.max(SQUARE, content + 2 * MARGIN);
    let x = (width - content) / 2;
    return {
        width,
        glyphs: glyphs.map(({ width, paths }) => {
            const placed = { x, paths };
            x += width + GAP;
            return placed;
        }),
    };
}
