import type { PublicationKind } from "$src/types";

/** How each kind of publication is labelled */
export const publicationKinds = {
    "bachelors-thesis": { cs: "Bakalářská práce", en: "Bachelor's thesis" },
} as const satisfies Record<PublicationKind, { cs: string; en: string }>;
