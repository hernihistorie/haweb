/**
 * How much of the scan the transcriber could read:
 * - good: all text is legible.
 * - partial: a few words are uncertain (marked `[?]`).
 * - poor: large parts are uncertain.
 * - unreadable: the scan is not usable. The body can be empty.
 */
export const TRANSCRIPTION_READABILITIES = ["good", "partial", "poor", "unreadable"] as const;

export type TranscriptionReadability = (typeof TRANSCRIPTION_READABILITIES)[number];

export function isTranscriptionReadability(value: unknown): value is TranscriptionReadability {
    return (TRANSCRIPTION_READABILITIES as readonly unknown[]).includes(value);
}

/** The value in the label "Strojová čitelnost: …" (machine readability) */
export const TRANSCRIPTION_READABILITY_NAMES: Record<
    TranscriptionReadability,
    { cs: string; en: string }
> = {
    good: { cs: "dobrá", en: "good" },
    partial: { cs: "částečná", en: "partial" },
    poor: { cs: "špatná", en: "poor" },
    unreadable: { cs: "nečitelný sken", en: "unreadable scan" },
};
