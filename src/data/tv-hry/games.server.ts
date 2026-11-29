/**
 * The comparison of first-generation TV games compiled by Jiří Bernášek, read straight from his
 * spreadsheet (see src/lib/vite/odsSheet.ts), which stays the only source of the data: a newer
 * version of the file is all it takes to update the pages.
 *
 * The spreadsheet has a game in each column and a property in each row:
 *
 *     Srovnání obvodů… (title)                              Přehled sestavil… (credit)
 *     Rodina her:         | Odyssey     | Pong       | …   |
 *     Funkce / vlastnost  | Brown Box…  | Elektor (NL/DE/GB) – Návod      | … | Komentář
 *                         |             | tv tennis 1975 | TV Tennis ext… |   |
 *     Konstrukce          | …           | …              | …              | … | (on the property)
 *
 * A heading over several columns groups the versions of a game named in the row below it. Cells
 * are also merged where games or properties share a value, and coloured by the kind of solution.
 */
import slugify from "slugify";
import sheet from "$src/data/articles/130-100x-jinak/src/srovnani-obvodu-tv-tenisy.ods?sheet";
import type { OdsCell } from "$src/lib/vite/odsSheet";
import { COLUMNS } from "./classify";
import { PROPERTY_GROUP_ORDER, UNCOMPARED_GROUP, type TvPropertyGroup } from "./groups";
import { plainText, toRichText, type RichText } from "./richText";

const FAMILY_ROW_LABEL = "Rodina her";
const HEADING_ROW_LABEL = "Funkce / vlastnost";
const COMMENT_COLUMN_LABEL = "Komentář";

/** The kinds of games, which end a heading: "Atari Pong (USA) 1972 - Arkáda" */
const KINDS = ["Konzole", "Návod", "Arkáda", "Kniha", "Článek", "čip"];
const KIND = new RegExp(`^(.*?)\\s*[–-]\\s*((?:${KINDS.join("|")})(?!\\p{L}).*)$`, "u");
const YEAR = /^(.*?)[\s,]*((?:19|20)\d{2}(?:\s*-\s*(?:19|20)\d{2})?\s*(?:\?|\(\?\))?)$/;
const COUNTRY = /^(.*\S)\s*\(([^()]*)\)$/;
const COUNTRY_CODE = /^[\p{Lu}/]{2,}\??$/u;
/** Page numbers after the names of the games of a book */
const PAGES = /\s*\(str\.[^)]*\)$/;

export type TvRef = { slug: string; name: string };

export type TvGameSummary = TvRef & {
    /** Name in the original language, where `name` is the Czech one given along with it */
    originalName?: string;
    /** Name of the version alone, for a game listed under the heading of its group */
    versionName?: string;
    /** The game's heading, and the heading of its version, as written in the spreadsheet */
    title: RichText;
    versionTitle?: RichText;
    /** Set for the versions of a game which share a heading */
    group?: { name: string; title: RichText };
    country?: string;
    year?: string;
    /** E.g. "Konzole" or "Návod", with whatever the spreadsheet adds to it */
    kind?: string;
    /** Background of the heading, which follows the kind */
    color?: string;
    families: TvRef[];
    /** The family as written in the spreadsheet, where it says more than the names of the families */
    familyNote?: string;
};

export type TvValue = {
    text: RichText;
    /**
     * Background of the cell. Within a property, the spreadsheet gives the same colour to games
     * which solve it alike.
     */
    color?: string;
    /** What else the value belongs to, where the spreadsheet has it in a merged cell */
    sharedGames: TvRef[];
    sharedProperties: TvRef[];
};

export type TvGame = TvGameSummary & {
    /** Notes written under the game's column, outside of any property */
    notes: RichText[];
};

export type TvFamily = TvRef & { games: TvGameSummary[] };

export type TvPropertySummary = TvRef & {
    /** The name as written in the spreadsheet, with its asides */
    label: RichText;
    /** The category the property is listed under (see groups.ts) */
    group: TvPropertyGroup;
};

export type TvProperty = TvPropertySummary & {
    /** The author's commentary on the property across all games */
    comment?: RichText;
    /** Other properties the commentary is for, where the spreadsheet has it in a merged cell */
    commentSharedWith: TvRef[];
};

/** A cell of a table of values. Merged cells of the spreadsheet stay merged. */
export type TvTableCell = { value: TvValue | null; games: number; properties: number };

export type TvValueRow = { property: TvPropertySummary; cells: (TvTableCell | null)[] };

type Found = { cell: OdsCell; row: number; column: number };

/** The cell at a position, or the merged cell which covers it */
function cellAt(row: number, column: number): Found | null {
    const cell = sheet.rows[row]?.[column];
    if (!cell) return null;
    if ("runs" in cell) return { cell, row, column };
    const [anchorRow, anchorColumn] = cell.mergedInto;
    const anchor = sheet.rows[anchorRow][anchorColumn];
    return anchor && "runs" in anchor
        ? { cell: anchor, row: anchorRow, column: anchorColumn }
        : null;
}

function textAt(row: number, column: number): string {
    const found = cellAt(row, column);
    return found ? plainText(toRichText(found.cell)) : "";
}

const toSlug = (text: string): string => slugify(text, { lower: true, strict: true, locale: "cs" });

function findRow(label: string): number {
    const row = sheet.rows.findIndex((_, row) => textAt(row, 0).startsWith(label));
    if (row < 0) throw new Error(`The TV games spreadsheet has no "${label}" row`);
    return row;
}

const familyRow = findRow(FAMILY_ROW_LABEL);
const headingRow = findRow(HEADING_ROW_LABEL);
const versionRow = headingRow + 1;
const commentColumn = sheet.rows[headingRow].findIndex(
    (_, column) => textAt(headingRow, column) === COMMENT_COLUMN_LABEL,
);
if (commentColumn < 0) {
    throw new Error(`The TV games spreadsheet has no "${COMMENT_COLUMN_LABEL}" column`);
}
if (cellAt(versionRow, 0)?.row !== headingRow) {
    throw new Error("The TV games spreadsheet doesn't have two rows of headings");
}

/** What the title of the spreadsheet says it compares, and who compiled it */
export const tvGamesSheet = (() => {
    const texts = sheet.rows[0]
        .map((_, column) => (cellAt(0, column)?.column === column ? textAt(0, column) : ""))
        .filter(Boolean);
    return { title: texts[0] ?? "", credit: texts.slice(1).join(" ") };
})();

type Heading = {
    name: string;
    originalName?: string;
    country?: string;
    year?: string;
    kind?: string;
};

/**
 * Takes apart a heading such as "Палестра 02 (Palestra 02, SSSR) 1978 – Konzole".
 * Whatever part isn't found is left in the name, which is the whole heading at worst.
 */
function parseHeading(text: string, { withCountry }: { withCountry: boolean }): Heading {
    const heading: Heading = { name: text };
    const kind = text.match(KIND);
    if (kind) [, heading.name, heading.kind] = kind;
    const year = heading.name.match(YEAR);
    if (year) [, heading.name, heading.year] = year;

    const country = withCountry && heading.name.match(COUNTRY);
    if (country) {
        // The Czech name of a foreign game is given along with the country
        const inBrackets = country[2].split(/,\s*(?=[^,]*$)/);
        const code = inBrackets.at(-1)!;
        if (COUNTRY_CODE.test(code)) {
            heading.country = code;
            if (inBrackets.length > 1) {
                heading.originalName = country[1];
                heading.name = inBrackets[0];
            } else {
                heading.name = country[1];
            }
        }
    }
    return heading;
}

type Column = { column: number; game: TvGameSummary; notes: RichText[] };
type Row = { row: number; property: TvProperty };

function parseFamilies(label: string): string[] {
    return label
        .replace(/[()?]/g, "")
        .split(",")
        .map((name) => name.trim().replace(/^vzdáleně\s+/i, ""))
        .filter(Boolean)
        .map((name) => name[0].toUpperCase() + name.slice(1));
}

function readGame(column: number): Column {
    const heading = cellAt(headingRow, column);
    if (!heading)
        throw new Error(`Column ${column + 1} of the TV games spreadsheet has no heading`);
    const title = toRichText(heading.cell);
    const parsed = parseHeading(plainText(title), { withCountry: true });

    // A heading which doesn't reach down to the second row has the game's version there
    const version = (heading.cell.rowSpan ?? 1) > 1 ? null : cellAt(versionRow, column);
    const versionTitle = version ? toRichText(version.cell) : undefined;
    const parsedVersion = versionTitle
        ? parseHeading(plainText(versionTitle), { withCountry: false })
        : undefined;
    const versionName = parsedVersion?.name.replace(PAGES, "");

    const familyLabel = textAt(familyRow, column);
    const families = parseFamilies(familyLabel);

    const name = versionName ? `${parsed.name} – ${versionName}` : parsed.name;
    // Versions are told apart well enough by the start of their common heading, without its
    // author or subtitle: "David L. Heiserman: How to Design and Build Your Own Custom TV Games"
    const shortName = versionName ? `${parsed.name.split(/[:,]/)[0]} – ${versionName}` : name;
    return {
        column,
        notes: [],
        game: {
            slug: toSlug(shortName),
            name,
            originalName: parsed.originalName,
            versionName,
            title,
            versionTitle,
            group: (heading.cell.colSpan ?? 1) > 1 ? { name: parsed.name, title } : undefined,
            country: parsed.country,
            year: parsedVersion?.year ?? parsed.year,
            kind: parsedVersion?.kind ?? parsed.kind,
            color: version?.cell.background ?? heading.cell.background,
            families: families.map((name) => ({ slug: toSlug(name), name })),
            familyNote:
                familyLabel.toLowerCase() !== families.join(", ").toLowerCase()
                    ? familyLabel
                    : undefined,
        },
    };
}

/** Pages are found by their slugs, so two games or properties can't have the same one */
function assertUnique(items: TvRef[], what: string) {
    const seen = new Set<string>();
    for (const { slug, name } of items) {
        if (!slug || seen.has(slug)) {
            throw new Error(
                `The TV games spreadsheet has ${what} "${name}" twice, or without a name`,
            );
        }
        seen.add(slug);
    }
}

const columns: Column[] = Array.from({ length: commentColumn - 1 }, (_, i) => readGame(i + 1));
assertUnique(
    columns.map(({ game }) => game),
    "the game",
);

/** Where the comparison of all games has each of its properties, and in which category */
const comparedAs = new Map(COLUMNS.map(({ slug, group }, index) => [slug, { group, index }]));

const rows: Row[] = [];
for (let row = versionRow + 1; row < sheet.rows.length; row++) {
    const label = cellAt(row, 0);
    const name = label ? plainText(toRichText(label.cell)) : "";
    if (!label || !name) {
        // Without a property, what's written under a game is a note on the game as a whole
        for (const { column, notes } of columns) {
            const note = cellAt(row, column);
            if (note?.cell.runs.length) notes.push(toRichText(note.cell));
        }
        continue;
    }
    // Asides in brackets explain the property rather than name it
    const slug = toSlug(name.replace(/\([^)]*\)/g, " ").replace(/\//g, " "));
    rows.push({
        row,
        property: {
            slug,
            name,
            label: toRichText(label.cell),
            group: comparedAs.get(slug)?.group ?? UNCOMPARED_GROUP,
            commentSharedWith: [],
        },
    });
}
// By category, and within it as in the comparison of all games. The properties the comparison
// leaves out stay in the order of the spreadsheet.
const listedAt = ({ property }: Row): number[] => [
    PROPERTY_GROUP_ORDER.indexOf(property.group),
    comparedAs.get(property.slug)?.index ?? 0,
];
rows.sort((a, b) => {
    const [groupA, indexA] = listedAt(a);
    const [groupB, indexB] = listedAt(b);
    return groupA - groupB || indexA - indexB;
});
assertUnique(
    rows.map(({ property }) => property),
    "the property",
);

const toRef = ({ slug, name }: TvRef): TvRef => ({ slug, name });

for (const { row, property } of rows) {
    const comment = cellAt(row, commentColumn);
    if (!comment?.cell.runs.length) continue;
    property.comment = toRichText(comment.cell);
    property.commentSharedWith = rows
        .filter(
            (other) => other.row !== row && cellAt(other.row, commentColumn)?.row === comment.row,
        )
        .map((other) => toRef(other.property));
}

function valueAt({ row }: Row, { column, game }: Column): { value: TvValue; key: string } | null {
    const found = cellAt(row, column);
    if (!found?.cell.runs.length) return null;
    const isSame = (row: number, column: number) => {
        const other = cellAt(row, column);
        return other?.row === found.row && other.column === found.column;
    };
    // Among the versions of a game, the name of the version is enough to tell which one is meant
    const nameFor = (other: TvGameSummary): string =>
        (other.group?.name === game.group?.name && other.versionName) || other.name;
    return {
        key: `${found.row}:${found.column}`,
        value: {
            text: toRichText(found.cell),
            color: found.cell.background,
            sharedGames: columns
                .filter((other) => other.column !== column && isSame(row, other.column))
                .map((other) => ({ slug: other.game.slug, name: nameFor(other.game) })),
            sharedProperties: rows
                .filter((other) => other.row !== row && isSame(other.row, column))
                .map((other) => toRef(other.property)),
        },
    };
}

/** In the order of the spreadsheet's columns */
export const tvGames: TvGameSummary[] = columns.map(({ game }) => game);

/** By category (see groups.ts), rather than in the order of the spreadsheet's rows */
export const tvProperties: TvProperty[] = rows.map(({ property }) => property);

export const summarizeProperty = ({ slug, name, label, group }: TvProperty): TvPropertySummary => ({
    slug,
    name,
    label,
    group,
});

/** In the order they first come up in the spreadsheet. Games may be in several, or in none. */
export const tvFamilies: TvFamily[] = [];
for (const game of tvGames) {
    for (const { slug, name } of game.families) {
        let family = tvFamilies.find((family) => family.slug === slug);
        if (!family) tvFamilies.push((family = { slug, name, games: [] }));
        family.games.push(game);
    }
}

const columnsBySlug = new Map(columns.map((column) => [column.game.slug, column]));
const rowsBySlug = new Map(rows.map((row) => [row.property.slug, row]));

export function tvGame(slug: string): TvGame | undefined {
    const column = columnsBySlug.get(slug);
    return column && { ...column.game, notes: column.notes };
}

export const tvProperty = (slug: string): TvProperty | undefined => rowsBySlug.get(slug)?.property;

export const tvFamily = (slug: string): TvFamily | undefined =>
    tvFamilies.find((family) => family.slug === slug);

/**
 * The values of the given games, as rows of properties with a cell for each game. A cell merged
 * with the one before it or above it in the spreadsheet is `null`, and the cell it's merged
 * into says how many games and properties it spans. Cells stay merged only within a category
 * of properties, as each category is listed under a heading of its own.
 */
export function tvValues(games: TvRef[], properties: TvRef[] = tvProperties): TvValueRow[] {
    const gameColumns = games.map(({ slug }) => columnsBySlug.get(slug)!);
    const propertyRows = properties.map(({ slug }) => rowsBySlug.get(slug)!);
    const values = propertyRows.map((row) => gameColumns.map((column) => valueAt(row, column)));
    const key = (property: number, game: number) => values[property]?.[game]?.key;
    const groupOf = (property: number) => propertyRows[property]?.property.group;
    /** Whether the game's value is the cell of a property listed right before or after */
    const merged = (property: number, other: number, game: number) =>
        groupOf(property) === groupOf(other) && key(property, game) === key(other, game);

    return values.map((propertyValues, p) => ({
        property: summarizeProperty(propertyRows[p].property),
        cells: propertyValues.map((found, g): TvTableCell | null => {
            if (!found) return { value: null, games: 1, properties: 1 };
            if (key(p, g - 1) === found.key || merged(p, p - 1, g)) return null;
            let gameSpan = 1;
            let propertySpan = 1;
            while (key(p, g + gameSpan) === found.key) gameSpan++;
            while (merged(p, p + propertySpan, g)) propertySpan++;
            return { value: found.value, games: gameSpan, properties: propertySpan };
        }),
    }));
}

/** The value a game has for a property, whether or not its cell is merged with others */
export function tvValue(game: TvRef, property: TvRef): TvValue | null {
    const row = rowsBySlug.get(property.slug);
    const column = columnsBySlug.get(game.slug);
    return (row && column && valueAt(row, column)?.value) ?? null;
}

/** The games before and after a game in the spreadsheet, which some of its values refer to */
export function tvNeighbours(slug: string): { previous?: TvRef; next?: TvRef } {
    const index = tvGames.findIndex((game) => game.slug === slug);
    return {
        previous: index > 0 ? toRef(tvGames[index - 1]) : undefined,
        next: index >= 0 && index < tvGames.length - 1 ? toRef(tvGames[index + 1]) : undefined,
    };
}
