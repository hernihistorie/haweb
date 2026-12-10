/**
 * Facts that the transcription of a scan read from the colophon or the cover
 * (`extracted` in the front matter). They come from OCR and can contain errors.
 */
export type TranscriptionColophon = {
    editorInChief: string | null;
    publisher: string | null;
    issn: string | null;
};

/** A person or company that the colophons of a magazine name, see colophons.server.ts */
export type ColophonName = {
    name: string;
    /** The runs of issues that name it, in catalog order: "#1–#30", "#35" */
    ranges: string[];
};

/** What the colophons of the transcribed issues of a magazine say, see colophons.server.ts */
export type MagazineColophons = {
    /** The number of issues whose transcriptions name at least one of these facts */
    issueCount: number;
    editorsInChief: ColophonName[];
    publishers: ColophonName[];
    issns: string[];
};
