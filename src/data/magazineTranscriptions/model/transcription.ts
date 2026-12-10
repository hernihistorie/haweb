import type { TranscriptionColophon } from "./colophon";
import type { TranscriptionKind } from "./kind";
import type { TranscriptionReadability } from "./readability";

/** The transcription of one MagDB scan. See transcriptions.server.ts. */
export type MagazineTranscription = {
    /** MagDB file id of the scan, the number in `MagDBFile.path` (/files/<id>/…) */
    fileId: number;
    kind: TranscriptionKind;
    readability: TranscriptionReadability;
    /** Magazine page numbers on the scan. A two-page spread has two. */
    pages: number[];
    magazineSlug: string;
    issueId: number;
    versionId: number;
    colophon: TranscriptionColophon;
    /** Markdown, without the front matter */
    body: string;
    /** Path of the file in the submodule, for error messages */
    path: string;
};

/**
 * A transcription as the issue page gets it: the Markdown body is already HTML
 * (see render.server.ts).
 */
export type RenderedMagazineTranscription = Omit<
    MagazineTranscription,
    "body" | "path" | "colophon"
> & {
    html: string;
};
