/**
 * The comparison of all TV games at once: a row for each game and a column for each property,
 * with the values of the spreadsheet abridged into marks (see classify.ts and marks.ts).
 */
import { classify, COLUMNS, type TvColumnDef, type TvReference } from "./classify";
import {
    summarizeProperty,
    tvFamilies,
    tvGames,
    tvProperties,
    tvProperty,
    tvValue,
    tvValues,
    type TvGameSummary,
    type TvProperty,
    type TvPropertySummary,
    type TvRef,
    type TvValueRow,
} from "./games.server";
import type { MarkId, TvFlag, TvMark } from "./marks";
import { plainText, type RichText } from "./richText";

export type TvMatrixColumn = {
    /** With the category which the columns are grouped by */
    property: TvPropertySummary;
    short: { cs: string; en: string };
};

export type TvMatrixCell = {
    marks: TvMark[];
    flags: TvFlag[];
    /** The value as written in the spreadsheet, and the background of its cell */
    text: RichText;
    color?: string;
    /** The row of the game whose value this one stands for: "(totéž)" */
    from?: number;
};

export type TvMatrixGame = Pick<
    TvGameSummary,
    | "slug"
    | "name"
    | "originalName"
    | "versionName"
    | "country"
    | "year"
    | "kind"
    | "color"
    | "families"
> & {
    /** Set for the versions of a game which share a heading */
    group?: string;
};

export type TvMatrixRow = { game: TvMatrixGame; cells: (TvMatrixCell | null)[] };

/** The games which values of other games refer to, by how the spreadsheet words it */
const REFERRED: Record<Exclude<TvReference, "previous">, (game: TvGameSummary) => boolean> = {
    "elektor-1974": (game) => !!game.group?.name.startsWith("Elektor") && game.year === "1974",
    "elektor-1975": (game) => !!game.group?.name.startsWith("Elektor") && game.year === "1975",
    // Of the article which later games extend: "(neliší se)"
    base: (game) => !!game.versionName?.startsWith("Základní verze"),
    odyssey: (game) => game.name.startsWith("Magnavox Odyssey"),
};

function referredRow(ref: TvReference, row: number): number {
    return ref === "previous" ? row - 1 : tvGames.findIndex(REFERRED[ref]);
}

const unclassified: string[] = [];

function readColumn(column: TvColumnDef, property: TvPropertySummary): (TvMatrixCell | null)[] {
    const values = tvGames.map((game) => tvValue(game, property));
    const read = values.map((value) => value && classify(column, plainText(value.text)));

    /** Follows "(totéž)" of a game which itself says "(totéž)" to the game which has the value */
    function resolve(row: number, seen: number[] = []): TvMatrixCell | null {
        const value = values[row];
        const own = read[row];
        if (!value || !own) return null;
        const cell: TvMatrixCell = { marks: own.marks, flags: own.flags, text: value.text };
        if (value.color) cell.color = value.color;
        if (!own.ref) return cell;

        const from = referredRow(own.ref, row);
        const referred = seen.includes(from) ? null : resolve(from, [...seen, row]);
        if (!referred) return { ...cell, marks: [["unclassified"]] };
        return {
            ...cell,
            marks: referred.marks,
            flags: [...new Set([...referred.flags, ...own.flags])],
            from: referred.from ?? from,
        };
    }

    return values.map((_, row) => {
        const cell = resolve(row);
        if (cell?.marks.some(([id]) => id === "unclassified")) {
            unclassified.push(`${property.name} / ${tvGames[row].name}: ${plainText(cell.text)}`);
        }
        return cell;
    });
}

const columns: { column: TvMatrixColumn; cells: (TvMatrixCell | null)[] }[] = [];
for (const def of COLUMNS) {
    const property = tvProperty(def.slug);
    if (!property) {
        // Renamed in the spreadsheet, so it's left out until it's given its new name in classify.ts
        console.warn(`TV games: the comparison has no property "${def.slug}" to show`);
        continue;
    }
    const summary = summarizeProperty(property);
    columns.push({
        column: { property: summary, short: def.short },
        cells: readColumn(def, summary),
    });
}

if (unclassified.length) {
    console.warn(
        `TV games: ${unclassified.length} values of the comparison aren't classified, ` +
            `see src/data/tv-hry/classify.ts:\n  ${unclassified.join("\n  ")}`,
    );
}

export const tvMatrix: { columns: TvMatrixColumn[]; rows: TvMatrixRow[] } = {
    columns: columns.map(({ column }) => column),
    rows: tvGames.map((game, row) => ({
        game: {
            slug: game.slug,
            name: game.name,
            originalName: game.originalName,
            versionName: game.versionName,
            group: game.group?.name,
            country: game.country,
            year: game.year,
            kind: game.kind,
            color: game.color,
            families: game.families,
        },
        cells: columns.map(({ cells }) => cells[row]),
    })),
};

/** A value of a game abridged into marks, for where it's shown along with its text */
export type TvAbridged = {
    marks: TvMark[];
    flags: TvFlag[];
    /** The game whose value this one stands for: "(totéž)" */
    from?: TvRef;
};

/** The values of games (see `tvValues`), with what each of them is abridged into */
export type TvMarkedValueRow = TvValueRow & {
    /** For each game; `null` where it has no value, or the property isn't in the comparison */
    marks: (TvAbridged | null)[];
};

const cellsByProperty = new Map(columns.map(({ column, cells }) => [column.property.slug, cells]));
const rowsByGame = new Map(tvGames.map((game, row) => [game.slug, row]));

/** The marks of a game's value, as in the comparison of all games */
export function tvAbridged(game: TvRef, property: TvRef): TvAbridged | null {
    const cell = cellsByProperty.get(property.slug)?.[rowsByGame.get(game.slug) ?? -1];
    if (!cell) return null;
    const abridged: TvAbridged = { marks: cell.marks, flags: cell.flags };
    if (cell.from !== undefined) {
        const { slug, name } = tvGames[cell.from];
        abridged.from = { slug, name };
    }
    return abridged;
}

export function tvMarkedValues(
    games: TvRef[],
    properties: TvRef[] = tvProperties,
): TvMarkedValueRow[] {
    return tvValues(games, properties).map((row) => ({
        ...row,
        marks: games.map((game) => tvAbridged(game, row.property)),
    }));
}

/** The family of the games which aren't played with a ball, as the spreadsheet names it */
const BALLLESS_FAMILY = "bez-mice";
if (!tvFamilies.some(({ slug }) => slug === BALLLESS_FAMILY)) {
    // Renamed in the spreadsheet, so its games list all properties until it's renamed here too
    console.warn(`TV games: there's no family "${BALLLESS_FAMILY}" to leave properties out of`);
}

const onlyMark = (abridged: TvAbridged | null, id: MarkId): boolean =>
    !!abridged?.marks.length && abridged.marks.every((mark) => mark[0] === id);

/**
 * The properties to list for the given games. Most properties are about a game of bat and
 * ball, so for a game without a ball, the ones the author says aren't about such a game are
 * left out: "není – jiný princip hry". Where several games are listed, a property is left out
 * only if none of them has anything else to say about it.
 */
export function tvListedProperties(games: TvGameSummary[]): TvProperty[] {
    const ballless = (game: TvGameSummary) =>
        game.families.some(({ slug }) => slug === BALLLESS_FAMILY);
    return tvProperties.filter((property) => {
        const values = games.map((game) => ({
            abridged: tvAbridged(game, property),
            ballless: ballless(game),
        }));
        const beside = values.filter(
            ({ abridged, ballless }) => ballless && onlyMark(abridged, "na"),
        );
        const silent = values.filter(({ abridged }) => !abridged || onlyMark(abridged, "none"));
        return !beside.length || beside.length + silent.length < games.length;
    });
}

/** How many values the comparison couldn't abridge, which a build should have none of */
export const tvMatrixUnclassified = unclassified.length;
