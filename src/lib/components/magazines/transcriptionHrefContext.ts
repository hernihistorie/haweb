import { createContext } from "svelte";
import type { MagDBFile } from "$src/lib/magdb";

/** Gives the link to the transcription of a scan, or undefined if the scan has no transcription */
export type TranscriptionHref = (file: MagDBFile) => string | undefined;

/**
 * The pages that show scans set this context. MagazinePageThumbnail gets the link from it,
 * and the lightbox shows the link. Without this context, the thumbnails have no link.
 */
export const [getTranscriptionHref, setTranscriptionHref, hasTranscriptionHref] =
    createContext<TranscriptionHref>();
