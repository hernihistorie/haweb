/**
 * Reads the transcriptions of magazine scans from the magdb-transcriptions submodule.
 * Each file in transcriptions/<magazine slug>/ has the transcription of one MagDB scan:
 * YAML front matter, then Markdown. See docs/transcription-guidelines.md in the submodule.
 *
 * The submodule is a private repository. If it is not checked out, there are no
 * transcriptions, and the site builds without them.
 */
import { parse } from "yaml";
import { magdbFileId, type MagDBFile } from "$src/lib/magdb";
import { isTranscriptionKind } from "./model/kind";
import { isTranscriptionReadability } from "./model/readability";
import type { MagazineTranscription } from "./model/transcription";

const PREFIX = "../magdb-transcriptions/";

const files = import.meta.glob<string>("../magdb-transcriptions/transcriptions/*/*.md", {
    query: "?raw",
    import: "default",
    eager: true,
});

/**
 * Parses one transcription file. The site uses only some fields of the front matter; for
 * example, of `extracted` it uses only the colophon facts. An error in a field that the site
 * uses fails the build.
 */
function parseTranscription(path: string, raw: string): MagazineTranscription {
    const fail = (message: string): never => {
        throw new Error(`magdb-transcriptions/${path}: ${message}`);
    };
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    if (!match) {
        return fail("no YAML front matter");
    }
    const meta = parse(match[1]) as Record<string, unknown> | null;
    const source = meta?.source as Record<string, unknown> | undefined;
    const issue = meta?.issue as Record<string, unknown> | undefined;
    const extracted = meta?.extracted as Record<string, unknown> | undefined;

    const integer = (value: unknown, name: string): number =>
        Number.isInteger(value) ? (value as number) : fail(`${name} is not an integer`);
    const extractedText = (name: string): string | null => {
        const value = extracted?.[name] ?? null;
        if (value === null) return null;
        return typeof value === "string"
            ? value.trim() || null
            : fail(`extracted.${name} is not text`);
    };

    const kind = meta?.kind;
    if (!isTranscriptionKind(kind)) {
        return fail(`unknown kind ${JSON.stringify(kind)}`);
    }
    const readability = meta?.readability;
    if (!isTranscriptionReadability(readability)) {
        return fail(`unknown readability ${JSON.stringify(readability)}`);
    }
    const pages = source?.pages;
    if (!Array.isArray(pages) || pages.length === 0) {
        fail("source.pages is not a list of page numbers");
    }
    const magazineSlug = issue?.magazine_slug;
    if (typeof magazineSlug !== "string" || magazineSlug === "") {
        fail("issue.magazine_slug is missing");
    }

    return {
        fileId: integer(source?.file_id, "source.file_id"),
        kind,
        readability,
        pages: (pages as unknown[]).map((page, i) => integer(page, `source.pages[${i}]`)),
        magazineSlug: magazineSlug as string,
        issueId: integer(issue?.issue_id, "issue.issue_id"),
        versionId: integer(issue?.version_id, "issue.version_id"),
        colophon: {
            editorInChief: extractedText("editor_in_chief"),
            publisher: extractedText("publisher"),
            issn: extractedText("issn"),
        },
        body: match[2].trim(),
        path,
    };
}

function loadTranscriptions(): Map<number, MagazineTranscription> {
    const byFileId = new Map<number, MagazineTranscription>();
    for (const [globPath, raw] of Object.entries(files)) {
        const transcription = parseTranscription(globPath.slice(PREFIX.length), raw);
        const other = byFileId.get(transcription.fileId);
        if (other) {
            throw new Error(
                `magdb-transcriptions: ${other.path} and ${transcription.path} ` +
                    `have the same file_id ${transcription.fileId}`,
            );
        }
        byFileId.set(transcription.fileId, transcription);
    }
    if (byFileId.size === 0) {
        console.warn(
            "warning: src/data/magdb-transcriptions has no transcriptions. " +
                "The site builds without them. Run ./update_submodules.sh to fetch them.",
        );
    }
    return byFileId;
}

/** By MagDB file id */
export const magazineTranscriptions: ReadonlyMap<number, MagazineTranscription> =
    loadTranscriptions();

/** The transcription of a MagDB scan, if there is one */
export function transcriptionOf(file: MagDBFile): MagazineTranscription | null {
    const fileId = magdbFileId(file);
    return fileId === null ? null : (magazineTranscriptions.get(fileId) ?? null);
}
