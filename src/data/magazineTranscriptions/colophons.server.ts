/**
 * Collects the colophon facts of the transcriptions of a magazine: who was the editor-in-chief
 * and the publisher of which issues, and the ISSN. The facts come from OCR, so the same name
 * can have several spellings. These rules join them:
 * - Text in parentheses (nicknames), academic titles and legal forms are removed.
 * - "… ve spolupráci s firmou …" after a publisher is removed.
 * - Names with the same words in a different order are the same name.
 * - Names that differ by at most two letters are the same name (OCR errors).
 */
import type { MagazineIssue } from "$src/lib/magdb";
import type { ColophonName, MagazineColophons, TranscriptionColophon } from "./model/colophon";
import type { MagazineTranscription } from "./model/transcription";
import { magazineTranscriptions } from "./transcriptions.server";

/** Academic titles in front of names: "Ing. Karel Papík" */
const ACADEMIC_TITLES = /\b(?:ing|mgr|bc|phdr|rndr|judr|mudr|doc|prof)\.\s*/gi;
/** Legal forms after the names of companies: "Art Consulting, spol. s r. o." */
const LEGAL_FORM =
    /[,\s]*\b(?:spol\.\s*s\.?\s*r\.\s*o\.?|s\.\s*r\.\s*o\.?|a\.\s*s\.?|k\.\s*s\.?|v\.\s*o\.\s*s\.?)\s*$/i;
/** Names with a key of at least this length can join a name that differs by two letters */
const MIN_FUZZY_KEY_LENGTH = 8;
const MAX_FUZZY_DISTANCE = 2;

function cleanPerson(text: string): string {
    return text
        .replace(/\(.*?\)/g, "")
        .replace(ACADEMIC_TITLES, "")
        .replace(/\s+/g, " ")
        .trim();
}

function cleanCompany(text: string): string {
    return text
        .split(/\s+ve spolupráci\b/i)[0]
        .replace(/\(.*?\)/g, "")
        .replace(LEGAL_FORM, "")
        .replace(/\s+/g, " ")
        .replace(/[\s,–-]+$/, "")
        .trim();
}

/** The words of a name in lowercase, sorted: "Martin Ludvík – PCP" → "ludvík martin pcp" */
function nameKey(name: string): string {
    const words = name.toLowerCase().split(/[^\p{L}\p{N}]+/u);
    return [...new Set(words.filter(Boolean))].sort().join(" ");
}

function editDistance(a: string, b: string): number {
    let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
        const current = [i];
        for (let j = 1; j <= b.length; j++) {
            current[j] = Math.min(
                previous[j] + 1,
                current[j - 1] + 1,
                previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
            );
        }
        previous = current;
    }
    return previous[b.length];
}

/**
 * The label of an issue in a range: its number ("#12"), else its title ("speciál GTA", "#7+#8"),
 * else its calendar id ("5/2002")
 */
function rangeLabel(issue: MagazineIssue): string {
    if (issue.issue_number !== null) return `#${issue.issue_number}`;
    return issue.issue_title?.trim() || issue.calendar_id || `id ${issue.id}`;
}

/**
 * The names in the issues, in the order of their first issue
 * @param names The name in each issue, or null, in catalog order
 */
function collectNames(
    issues: MagazineIssue[],
    names: (string | null)[],
    clean: (text: string) => string,
): ColophonName[] {
    const keys: string[] = [];
    const canonicalKey = (name: string): string => {
        const key = nameKey(name);
        const similar = keys.find(
            (other) =>
                other === key ||
                (Math.min(key.length, other.length) >= MIN_FUZZY_KEY_LENGTH &&
                    editDistance(key, other) <= MAX_FUZZY_DISTANCE),
        );
        if (similar !== undefined) return similar;
        keys.push(key);
        return key;
    };

    const collected = new Map<string, { spellings: Map<string, number>; ranges: string[] }>();
    let run: { key: string; first: MagazineIssue; last: MagazineIssue } | null = null;
    const endRun = () => {
        if (!run) return;
        const { first, last } = run;
        collected
            .get(run.key)!
            .ranges.push(
                first === last ? rangeLabel(first) : `${rangeLabel(first)}–${rangeLabel(last)}`,
            );
    };

    issues.forEach((issue, i) => {
        const name = names[i] === null ? "" : clean(names[i]);
        if (!name) return;
        const key = canonicalKey(name);
        const entry = collected.get(key) ?? { spellings: new Map(), ranges: [] };
        collected.set(key, entry);
        entry.spellings.set(name, (entry.spellings.get(name) ?? 0) + 1);
        if (run?.key === key) {
            run.last = issue;
        } else {
            endRun();
            run = { key, first: issue, last: issue };
        }
    });
    endRun();

    return [...collected.values()].map(({ spellings, ranges }) => ({
        // The most frequent spelling
        name: [...spellings].sort((a, b) => b[1] - a[1])[0][0],
        ranges,
    }));
}

/** The ISSNs in the issues, the most frequent first. An ISSN in only one issue is an OCR error if others are more frequent. */
function collectIssns(issns: (string | null)[]): string[] {
    const counts = new Map<string, number>();
    for (const text of issns) {
        const digits = text?.toUpperCase().replace(/[^\dX]/g, "");
        if (!digits || !/^\d{7}[\dX]$/.test(digits)) continue;
        const issn = `${digits.slice(0, 4)}-${digits.slice(4)}`;
        counts.set(issn, (counts.get(issn) ?? 0) + 1);
    }
    const sorted = [...counts].sort((a, b) => b[1] - a[1]);
    const repeated = sorted.filter(([, count]) => count > 1);
    return (repeated.length ? repeated : sorted).map(([issn]) => issn);
}

let transcriptionsByIssue: Map<number, MagazineTranscription[]> | null = null;

/** The colophon facts of an issue: of each fact, the first that a transcription has */
function issueColophon(issue: MagazineIssue): TranscriptionColophon {
    if (!transcriptionsByIssue) {
        transcriptionsByIssue = new Map();
        for (const transcription of magazineTranscriptions.values()) {
            const list = transcriptionsByIssue.get(transcription.issueId) ?? [];
            transcriptionsByIssue.set(transcription.issueId, [...list, transcription]);
        }
    }
    const colophons = (transcriptionsByIssue.get(issue.id) ?? []).map((t) => t.colophon);
    const first = (fact: keyof TranscriptionColophon) =>
        colophons.find((colophon) => colophon[fact] !== null)?.[fact] ?? null;
    return {
        editorInChief: first("editorInChief"),
        publisher: first("publisher"),
        issn: first("issn"),
    };
}

/**
 * What the colophons of the transcribed issues of a magazine say, or null if no transcription
 * has a colophon fact
 * @param issues All issues of the magazine, in catalog order
 */
export function magazineColophons(issues: MagazineIssue[]): MagazineColophons | null {
    const colophons = issues.map(issueColophon);
    const issueCount = colophons.filter(
        (colophon) => colophon.editorInChief || colophon.publisher || colophon.issn,
    ).length;
    if (issueCount === 0) return null;
    return {
        issueCount,
        editorsInChief: collectNames(
            issues,
            colophons.map((colophon) => colophon.editorInChief),
            cleanPerson,
        ),
        publishers: collectNames(
            issues,
            colophons.map((colophon) => colophon.publisher),
            cleanCompany,
        ),
        issns: collectIssns(colophons.map((colophon) => colophon.issn)),
    };
}
