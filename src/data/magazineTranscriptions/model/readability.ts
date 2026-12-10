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
