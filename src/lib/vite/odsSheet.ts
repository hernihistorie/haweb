import { readFile } from "node:fs/promises";
import { strFromU8, unzipSync } from "fflate";
import { parseDocument } from "htmlparser2";
import type { Plugin } from "vite";

const QUERY = "?sheet";

/** A stretch of a cell's text with the same formatting */
export type OdsRun = {
    text: string;
    bold?: true;
    italic?: true;
    underline?: true;
    /** Text colour as set in the spreadsheet, e.g. "#2e7d32" */
    color?: string;
    /** Font size in points, where the spreadsheet sets one */
    size?: number;
    /** Target of a hyperlink */
    href?: string;
};

export type OdsCell = {
    /** The cell's text; paragraphs and line breaks are "\n" */
    runs: OdsRun[];
    /** Background colour as set in the spreadsheet, e.g. "#ffff00" */
    background?: string;
    /** Number of columns and rows a merged cell covers */
    colSpan?: number;
    rowSpan?: number;
};

/** A position covered by a merged cell: the row and column of that cell */
export type OdsMergedInto = { mergedInto: [row: number, column: number] };

export type OdsSheet = {
    name: string;
    /** By row and column; `null` where there's neither text nor a background */
    rows: (OdsCell | OdsMergedInto | null)[][];
};

type XmlNode = ReturnType<typeof parseDocument>["children"][number];
type XmlElement = Extract<XmlNode, { attribs: unknown }>;

type RunFormat = Omit<OdsRun, "text">;

/** What a style sets; `false` where it turns off what its parent or the cell turns on */
type TextStyle = {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    color?: string;
    size?: number;
};
type Style = { parent?: string; text: TextStyle; background?: string };

const FORMAT_KEYS = ["bold", "italic", "underline", "color", "size", "href"] as const;

const isSameFormat = (a: RunFormat, b: RunFormat): boolean =>
    FORMAT_KEYS.every((key) => a[key] === b[key]);

const isElement = (node: XmlNode): node is XmlElement => "attribs" in node;

const childElements = (node: XmlElement, name?: string): XmlElement[] =>
    node.children.filter(isElement).filter((child) => !name || child.name === name);

function* descendants(node: XmlElement, name: string): Generator<XmlElement> {
    for (const child of childElements(node)) {
        if (child.name === name) yield child;
        yield* descendants(child, name);
    }
}

/** Reads the formatting a style sets by itself; what it leaves unset comes from its parent */
function readStyle(element: XmlElement): Style {
    const style: Style = { parent: element.attribs["style:parent-style-name"], text: {} };
    for (const properties of childElements(element)) {
        const attribs = properties.attribs;
        if (properties.name === "style:table-cell-properties") {
            style.background = attribs["fo:background-color"];
        } else if (properties.name === "style:text-properties") {
            if (attribs["fo:font-weight"]) style.text.bold = attribs["fo:font-weight"] === "bold";
            if (attribs["fo:font-style"]) style.text.italic = attribs["fo:font-style"] === "italic";
            if (attribs["style:text-underline-style"]) {
                style.text.underline = attribs["style:text-underline-style"] !== "none";
            }
            if (attribs["fo:color"]) style.text.color = attribs["fo:color"];
            if (attribs["fo:font-size"]?.endsWith("pt")) {
                style.text.size = parseFloat(attribs["fo:font-size"]);
            }
        }
    }
    return style;
}

function readStyles(...documents: XmlElement[]): Map<string, Style> {
    const styles = new Map<string, Style>();
    for (const document of documents) {
        for (const element of descendants(document, "style:style")) {
            styles.set(element.attribs["style:name"], readStyle(element));
        }
    }
    return styles;
}

/** The formatting of a style, with what it inherits from its parents */
function resolveStyle(styles: Map<string, Style>, name: string | undefined): Style {
    const chain: Style[] = [];
    for (let style = name && styles.get(name); style && chain.length < 16;) {
        chain.unshift(style);
        style = style.parent ? styles.get(style.parent) : undefined;
    }
    const resolved: Style = { text: {} };
    for (const style of chain) {
        Object.assign(resolved.text, style.text);
        resolved.background = style.background ?? resolved.background;
    }
    return resolved;
}

/** Drops what doesn't differ from plain text, so that a run only carries what it sets */
function runFormat(style: TextStyle, href: string | undefined): RunFormat {
    const format: RunFormat = {};
    if (style.bold) format.bold = true;
    if (style.italic) format.italic = true;
    if (style.underline) format.underline = true;
    if (style.color && style.color !== "#000000") format.color = style.color;
    if (style.size !== undefined) format.size = style.size;
    if (href) format.href = href;
    return format;
}

function readCell(element: XmlElement, styles: Map<string, Style>): OdsCell | null {
    const cellStyle = resolveStyle(styles, element.attribs["table:style-name"]);
    const runs: OdsRun[] = [];

    function push(text: string, style: TextStyle, href?: string) {
        if (!text) return;
        const format = runFormat(style, href);
        const last = runs.at(-1);
        // Neighbouring spans often differ only in what the spreadsheet keeps track of
        if (last && isSameFormat(last, format)) {
            last.text += text;
        } else {
            runs.push({ text, ...format });
        }
    }

    function walk(nodes: XmlNode[], style: TextStyle, href?: string) {
        for (const node of nodes) {
            if (node.type === "text") {
                push(node.data, style, href);
            } else if (!isElement(node)) {
                continue;
            } else if (node.name === "text:s") {
                push(" ".repeat(Number(node.attribs["text:c"] ?? 1)), style, href);
            } else if (node.name === "text:line-break") {
                push("\n", style, href);
            } else if (node.name === "text:tab") {
                push("\t", style, href);
            } else if (node.name === "text:span") {
                const span = resolveStyle(styles, node.attribs["text:style-name"]);
                walk(node.children, { ...style, ...span.text }, href);
            } else if (node.name === "text:a") {
                walk(node.children, style, node.attribs["xlink:href"]);
            }
        }
    }

    // Comments on a cell are `office:annotation`, which has paragraphs of its own
    childElements(element, "text:p").forEach((paragraph, i) => {
        if (i > 0) push("\n", cellStyle.text);
        walk(paragraph.children, cellStyle.text);
    });

    const background =
        cellStyle.background && cellStyle.background !== "transparent"
            ? cellStyle.background
            : undefined;
    if (!runs.length && !background) return null;

    const cell: OdsCell = { runs };
    if (background) cell.background = background;
    const colSpan = Number(element.attribs["table:number-columns-spanned"] ?? 1);
    const rowSpan = Number(element.attribs["table:number-rows-spanned"] ?? 1);
    if (colSpan > 1) cell.colSpan = colSpan;
    if (rowSpan > 1) cell.rowSpan = rowSpan;
    return cell;
}

/**
 * A sheet is padded to its full size by repeating its last cells and rows many times over.
 * Those have no text, but may have a background, e.g. where a whole column is coloured.
 */
const isFiller = (cell: OdsCell | OdsMergedInto, repeated: number): boolean =>
    repeated > 100 && "runs" in cell && !cell.runs.length;

function readSheet(table: XmlElement, styles: Map<string, Style>): OdsSheet {
    const rows: OdsSheet["rows"] = [];
    let rowIndex = 0;
    for (const row of descendants(table, "table:table-row")) {
        const cells: OdsSheet["rows"][number] = [];
        let column = 0;
        for (const element of childElements(row)) {
            const repeated = Number(element.attribs["table:number-columns-repeated"] ?? 1);
            // Covered cells are filled in from the cell they're merged into, below
            const cell = element.name === "table:table-cell" ? readCell(element, styles) : null;
            if (cell && !isFiller(cell, repeated)) {
                for (let i = 0; i < repeated; i++) cells[column + i] = structuredClone(cell);
            }
            column += repeated;
        }
        const repeated = Number(row.attribs["table:number-rows-repeated"] ?? 1);
        if (cells.some((cell) => cell && !isFiller(cell, repeated))) {
            for (let i = 0; i < repeated; i++) rows[rowIndex + i] = structuredClone(cells);
        }
        rowIndex += repeated;
    }

    const width = Math.max(0, ...rows.map((row) => row?.length ?? 0));
    const grid = Array.from({ length: rows.length }, (_, r) =>
        Array.from({ length: width }, (_, c) => rows[r]?.[c] ?? null),
    );
    grid.forEach((row, r) =>
        row.forEach((cell, c) => {
            if (!cell || "mergedInto" in cell) return;
            for (let i = 0; i < (cell.rowSpan ?? 1); i++) {
                for (let j = 0; j < (cell.colSpan ?? 1); j++) {
                    if ((i || j) && grid[r + i] && c + j < width) {
                        grid[r + i][c + j] = { mergedInto: [r, c] };
                    }
                }
            }
        }),
    );
    return { name: table.attribs["table:name"], rows: grid };
}

/** Reads the sheets of an OpenDocument spreadsheet (.ods), with the formatting of their cells */
export function readOds(file: Uint8Array): OdsSheet[] {
    const files = unzipSync(file, {
        filter: ({ name }) => name === "content.xml" || name === "styles.xml",
    });
    const [content, common] = ["content.xml", "styles.xml"].map((name) => {
        if (!files[name]) throw new Error(`Not an OpenDocument spreadsheet: ${name} is missing`);
        const root = parseDocument(strFromU8(files[name]), { xmlMode: true }).children;
        return root.filter(isElement)[0];
    });
    const styles = readStyles(common, content);
    return [...descendants(content, "table:table")].map((table) => readSheet(table, styles));
}

/**
 * Lets OpenDocument spreadsheets be imported with `?sheet` to get their first sheet as an
 * `OdsSheet`: the text of each cell with its formatting, background and merged cells.
 * Read at build time, so that a spreadsheet kept in the repository is the source of the data
 * shown on the website, without being converted by hand or ending up in the bundle.
 */
export function odsSheet(): Plugin {
    return {
        name: "ods-sheet",
        // Before Vite's asset plugin, which would otherwise turn the spreadsheet into a URL
        enforce: "pre",
        async load(id) {
            if (!id.endsWith(".ods" + QUERY)) return;
            const file = id.slice(0, -QUERY.length);
            this.addWatchFile(file);

            const [sheet] = readOds(new Uint8Array(await readFile(file)));
            if (!sheet) throw new Error(`${file} has no sheets`);
            return `export default ${JSON.stringify(sheet)};`;
        },
    };
}
