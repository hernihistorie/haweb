import type { IconProps } from "@lucide/svelte";
import IconBook from "@lucide/svelte/icons/book";
import IconBookOpen from "@lucide/svelte/icons/book-open";
import IconBrickWall from "@lucide/svelte/icons/brick-wall";
import IconCircleDot from "@lucide/svelte/icons/circle-dot";
import IconCircuitBoard from "@lucide/svelte/icons/circuit-board";
import IconCoins from "@lucide/svelte/icons/coins";
import IconCpu from "@lucide/svelte/icons/cpu";
import IconCrosshair from "@lucide/svelte/icons/crosshair";
import IconFlag from "@lucide/svelte/icons/flag";
import IconGamepad from "@lucide/svelte/icons/gamepad-2";
import IconGauge from "@lucide/svelte/icons/gauge";
import IconJoystick from "@lucide/svelte/icons/joystick";
import IconLightbulb from "@lucide/svelte/icons/lightbulb";
import IconListChecks from "@lucide/svelte/icons/list-checks";
import IconMerge from "@lucide/svelte/icons/merge";
import IconMicrochip from "@lucide/svelte/icons/microchip";
import IconMoveHorizontal from "@lucide/svelte/icons/move-horizontal";
import IconMoveVertical from "@lucide/svelte/icons/move-vertical";
import IconNetwork from "@lucide/svelte/icons/network";
import IconNewspaper from "@lucide/svelte/icons/newspaper";
import IconPlay from "@lucide/svelte/icons/play";
import IconPlug from "@lucide/svelte/icons/plug";
import IconRadioTower from "@lucide/svelte/icons/radio-tower";
import IconRectangleHorizontal from "@lucide/svelte/icons/rectangle-horizontal";
import IconShapes from "@lucide/svelte/icons/shapes";
import IconSlidersHorizontal from "@lucide/svelte/icons/sliders-horizontal";
import IconSquareSplitHorizontal from "@lucide/svelte/icons/square-split-horizontal";
import IconStickyNote from "@lucide/svelte/icons/sticky-note";
import IconTag from "@lucide/svelte/icons/tag";
import IconTimer from "@lucide/svelte/icons/timer";
import IconTriangleAlert from "@lucide/svelte/icons/triangle-alert";
import IconTv from "@lucide/svelte/icons/tv";
import IconUsers from "@lucide/svelte/icons/users";
import IconVolume from "@lucide/svelte/icons/volume-2";
import IconWrench from "@lucide/svelte/icons/wrench";
import type { Component } from "svelte";

/** The shapes of an icon drawn for the project, on Lucide's 24×24 grid and in its style */
export type CustomIcon = [tag: "path" | "circle", attrs: Record<string, string>][];

/** An icon of Lucide, or one drawn for the project. Shown by TvIcon.svelte. */
export type TvIconSource = Component<IconProps> | CustomIcon;

// Lucide has no icons for what happens on the court of a TV game, so these are drawn after it

/** A ball bouncing off a paddle */
const paddleBounce: CustomIcon = [
    ["path", { d: "M5 6v12" }],
    ["path", { d: "M20 4 9 12l5 3.6" }],
    ["circle", { cx: "18", cy: "18.5", r: "2" }],
];

/** A ball bouncing between the top and the bottom of the court */
const wallBounce: CustomIcon = [
    ["path", { d: "M3 3h18" }],
    ["path", { d: "M3 21h18" }],
    ["path", { d: "m3 13 4.5-6 9 10 4.5-6" }],
];

/** A ball changing its direction as it crosses the net */
const netDeflection: CustomIcon = [
    ["path", { d: "M12 2v2" }],
    ["path", { d: "M12 7v3" }],
    ["path", { d: "M12 19v3" }],
    ["path", { d: "M3 14h9l8-7" }],
];

/** A ball hitting a paddle */
export const collision: CustomIcon = [
    ["path", { d: "M5 4v16" }],
    ["circle", { cx: "10.5", cy: "12", r: "3.5" }],
    ["path", { d: "m17 8 2-2" }],
    ["path", { d: "M18 12h3" }],
    ["path", { d: "m17 16 2 2" }],
];

/** The score of a match, 1:2 */
const score: CustomIcon = [
    ["path", { d: "M5 5v14" }],
    ["path", { d: "M12 9v.01" }],
    ["path", { d: "M12 15v.01" }],
    ["path", { d: "M15 5h5v7h-5v7h5" }],
];

/** A digit of a seven-segment display */
export const sevenSegment: CustomIcon = [
    ["path", { d: "M9 4h6" }],
    ["path", { d: "M9 12h6" }],
    ["path", { d: "M9 20h6" }],
    ["path", { d: "M7 6v4" }],
    ["path", { d: "M7 14v4" }],
    ["path", { d: "M17 6v4" }],
    ["path", { d: "M17 14v4" }],
];

/** The digit of a display which doesn't show, crossed out the way Lucide's "off" icons are */
const sevenSegmentOff: CustomIcon = [...sevenSegment, ["path", { d: "m2 2 20 20" }]];

/** A pulse in a signal, whose length makes the size of an object on the screen */
const pulse: CustomIcon = [["path", { d: "M2 17h5V7h10v10h5" }]];

/**
 * By the slug of the property, which comes from its name in the spreadsheet (see
 * src/data/tv-hry/games.server.ts). A property that's new or renamed there gets the icon
 * for any other property until it's given one here.
 */
const PROPERTY_ICONS: Record<string, TvIconSource> = {
    "pocet-d-t-io-hlavni-technologie": IconCpu,
    "inspirace-odkud": IconLightbulb,
    konstrukce: IconCircuitBoard,
    ovladani: IconJoystick,
    "podani-mice": IconPlay,
    "poloha-mice-po-golu": IconCircleDot,
    "volba-rychlosti": IconGauge,
    "pocet-hracu": IconUsers,
    "pocet-a-zpusob-volby-her": IconListChecks,
    zvuk: IconVolume,
    "odraz-od-palky": paddleBounce,
    "detekce-kolizi": collision,
    "alternativa-s-inverznimi-objekty": IconBrickWall,
    "odraz-nahore-dole": wallBounce,
    "zmena-smeru-na-siti": netDeflection,
    mantinely: IconRectangleHorizontal,
    "pocitani-skore": score,
    "zobrazeni-skore": sevenSegment,
    "skryvani-skore": sevenSegmentOff,
    "konec-hry": IconFlag,
    "svetelna-puska": IconCrosshair,
    "zdroj-horizontalni-synchronizace": IconMoveHorizontal,
    "zdroj-vertikalni-synchronizace": IconMoveVertical,
    "zpozdeni-dle-polohy-objektu": IconTimer,
    "delka-pulsu-objektu": pulse,
    "slouceni-videosignalu": IconMerge,
    "vystupni-modulator": IconRadioTower,
    "napajeci-zdroj": IconPlug,
    "generator-stredove-site-cary": IconSquareSplitHorizontal,
    "poznamka-dalsi-vlastnosti-hry": IconStickyNote,
    zdroj: IconBookOpen,
    "orientacni-pocty-chyb": IconTriangleAlert,
};

export const propertyIcon = (slug: string): TvIconSource => PROPERTY_ICONS[slug] ?? IconTag;

/** By the word a game's kind starts with: "Konzole / Kit", "čip pro Konzole i Návod" */
const KIND_ICONS: [kind: string, icon: TvIconSource][] = [
    ["Konzole", IconGamepad],
    ["Návod", IconWrench],
    ["Arkáda", IconCoins],
    ["Kniha", IconBook],
    ["Článek", IconNewspaper],
    ["čip", IconMicrochip],
];

export const kindIcon = (kind: string | undefined): TvIconSource | undefined =>
    KIND_ICONS.find(([word]) => kind?.startsWith(word))?.[1];

/** For the lists of the project: its games, their families and their properties */
export const SECTION_ICONS = {
    games: IconTv,
    families: IconNetwork,
    properties: IconSlidersHorizontal,
    legend: IconShapes,
} satisfies Record<string, TvIconSource>;
