import { czechPlural, englishPlural } from "$src/lib/loc";
import { localizeHref } from "$src/lib/paraglide/runtime";
import type { LocalizedString } from "$src/types";

export const TV_GAMES_PATH = "/projects/tv-hry";

/** The games with the comparison of their circuits and features, a section of the project */
export const GAMES = { cs: "Hry", en: "Games" } as const;

export const GAMES_PATH = `${TV_GAMES_PATH}/games`;

/** All games compared at once, with their values abridged into marks */
export const COMPARISON = { cs: "Srovnání", en: "Comparison" } as const;

export const COMPARISON_PATH = `${TV_GAMES_PATH}/comparison`;

/** The part of the comparison's legend with the marks of a property */
export const legendId = (slug: string): string => `legend-${slug}`;

export const legendHref = (slug?: string): string =>
    localizeHref(`${COMPARISON_PATH}/`) + `#${slug ? legendId(slug) : "legend"}`;

/** The lists are sections of the games' page, which paths without a slug redirect to */
export const SECTIONS = {
    games: { cs: "Všechny hry", en: "All games" },
    families: { cs: "Rodiny her", en: "Game families" },
    properties: { cs: "Vlastnosti", en: "Properties" },
} as const;

export type Section = keyof typeof SECTIONS;

export const gameHref = (slug: string): string => localizeHref(`${GAMES_PATH}/${slug}/`);

export const familyHref = (slug: string): string =>
    localizeHref(`${TV_GAMES_PATH}/families/${slug}/`);

export const propertyHref = (slug: string): string =>
    localizeHref(`${TV_GAMES_PATH}/properties/${slug}/`);

export const gameCountLabel = (count: number): LocalizedString => ({
    cs: `${count} ${czechPlural(count, "hra", "hry", "her")}`,
    en: `${count} ${englishPlural(count, "game", "games")}`,
});
