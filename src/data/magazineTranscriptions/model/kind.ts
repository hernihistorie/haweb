/** Which page of the magazine the scan shows */
export const TRANSCRIPTION_KINDS = ["cover", "index"] as const;

export type TranscriptionKind = (typeof TRANSCRIPTION_KINDS)[number];

export function isTranscriptionKind(value: unknown): value is TranscriptionKind {
    return (TRANSCRIPTION_KINDS as readonly unknown[]).includes(value);
}
