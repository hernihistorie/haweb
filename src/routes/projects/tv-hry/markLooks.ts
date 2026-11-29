/**
 * How the marks of the comparison of all games look (see src/data/tv-hry/marks.ts for what they
 * mean): an icon where there's a picture for the thing, a few letters where engineers have an
 * abbreviation for it.
 */
import IconArrowLeftRight from "@lucide/svelte/icons/arrow-left-right";
import IconArrowRight from "@lucide/svelte/icons/arrow-right";
import IconArrowUpDown from "@lucide/svelte/icons/arrow-up-down";
import IconAudioWaveform from "@lucide/svelte/icons/audio-waveform";
import IconBatteryMedium from "@lucide/svelte/icons/battery-medium";
import IconBinary from "@lucide/svelte/icons/binary";
import IconBlocks from "@lucide/svelte/icons/blocks";
import IconBomb from "@lucide/svelte/icons/bomb";
import IconBug from "@lucide/svelte/icons/bug";
import IconCable from "@lucide/svelte/icons/cable";
import IconSteps from "@lucide/svelte/icons/chart-no-axes-column-increasing";
import IconCheck from "@lucide/svelte/icons/check";
import IconChevronsRight from "@lucide/svelte/icons/chevrons-right";
import IconCircleDashed from "@lucide/svelte/icons/circle-dashed";
import IconCircleEllipsis from "@lucide/svelte/icons/circle-ellipsis";
import IconCircleHelp from "@lucide/svelte/icons/circle-help";
import IconCirclePlay from "@lucide/svelte/icons/circle-play";
import IconCircleStop from "@lucide/svelte/icons/circle-stop";
import IconCircuitBoard from "@lucide/svelte/icons/circuit-board";
import IconClock from "@lucide/svelte/icons/clock";
import IconCoins from "@lucide/svelte/icons/coins";
import IconContrast from "@lucide/svelte/icons/contrast";
import IconCrosshair from "@lucide/svelte/icons/crosshair";
import IconDices from "@lucide/svelte/icons/dices";
import IconEqual from "@lucide/svelte/icons/equal";
import IconEye from "@lucide/svelte/icons/eye";
import IconEyeOff from "@lucide/svelte/icons/eye-off";
import IconFlipVertical from "@lucide/svelte/icons/flip-vertical";
import IconFunnel from "@lucide/svelte/icons/funnel";
import IconGrip from "@lucide/svelte/icons/grip";
import IconHand from "@lucide/svelte/icons/hand";
import IconHourglass from "@lucide/svelte/icons/hourglass";
import IconInfinity from "@lucide/svelte/icons/infinity";
import IconJoystick from "@lucide/svelte/icons/joystick";
import IconLayers from "@lucide/svelte/icons/layers";
import IconLogIn from "@lucide/svelte/icons/log-in";
import IconMapPin from "@lucide/svelte/icons/map-pin";
import IconMicrochip from "@lucide/svelte/icons/microchip";
import IconMonitorOff from "@lucide/svelte/icons/monitor-off";
import IconMusic from "@lucide/svelte/icons/music";
import IconPalette from "@lucide/svelte/icons/palette";
import IconPause from "@lucide/svelte/icons/pause";
import IconPlug from "@lucide/svelte/icons/plug";
import IconRocket from "@lucide/svelte/icons/rocket";
import IconRotateCcw from "@lucide/svelte/icons/rotate-ccw";
import IconShoppingCart from "@lucide/svelte/icons/shopping-cart";
import IconSkull from "@lucide/svelte/icons/skull";
import IconSlidersVertical from "@lucide/svelte/icons/sliders-vertical";
import IconSquare from "@lucide/svelte/icons/square";
import IconSquareActivity from "@lucide/svelte/icons/square-activity";
import IconSquareArrowOut from "@lucide/svelte/icons/square-arrow-out-up-right";
import IconTally from "@lucide/svelte/icons/tally-5";
import IconThermometer from "@lucide/svelte/icons/thermometer";
import IconTimer from "@lucide/svelte/icons/timer";
import IconTimerOff from "@lucide/svelte/icons/timer-off";
import IconToggleLeft from "@lucide/svelte/icons/toggle-left";
import IconTrendingUp from "@lucide/svelte/icons/trending-up";
import IconTrophy from "@lucide/svelte/icons/trophy";
import IconTv from "@lucide/svelte/icons/tv";
import IconVolume1 from "@lucide/svelte/icons/volume-1";
import IconVolume2 from "@lucide/svelte/icons/volume-2";
import IconWaves from "@lucide/svelte/icons/waves";
import type { MarkId } from "$src/data/tv-hry/marks";
import { collision, sevenSegment, type CustomIcon, type TvIconSource } from "./icons";

export type MarkLook =
    | { icon: TvIconSource }
    /** A few letters drawn like an icon (see lettering.ts), for what goes by an abbreviation */
    | { letters: string }
    /** A plain sign, for what isn't there */
    | { sign: string }
    /** Nothing but the count of the mark */
    | { count: true };

// Drawn on Lucide's 24×24 grid and in its style, like the icons of the properties (icons.ts).
// Circuit symbols are the ones of a schematic, the rest shows the court as it's on the screen.

/** A transistor */
const transistor: CustomIcon = [
    ["circle", { cx: "13", cy: "12", r: "9" }],
    ["path", { d: "M1 12h8" }],
    ["path", { d: "M9 8v8" }],
    ["path", { d: "m9 10.5 6-3.5" }],
    ["path", { d: "m9 13.5 6 3.5" }],
];

const diode: CustomIcon = [
    ["path", { d: "M2 12h6" }],
    ["path", { d: "M16 12h6" }],
    ["path", { d: "M8 7v10l8-5z" }],
    ["path", { d: "M16 7v10" }],
];

const resistor: CustomIcon = [["path", { d: "M2 12h3.5l1.5-4 3 8 3-8 3 8 1.5-4H22" }]];

/** A comparator, drawn as an operational amplifier */
const comparator: CustomIcon = [
    ["path", { d: "M7 4v16l13-8z" }],
    ["path", { d: "M3 9h4" }],
    ["path", { d: "M3 15h4" }],
    ["path", { d: "M20 12h2" }],
];

/** An open contact */
const contact: CustomIcon = [
    ["path", { d: "M2 15h5" }],
    ["path", { d: "M17 15h5" }],
    ["path", { d: "m7 15 9-6" }],
];

const crystal: CustomIcon = [
    ["path", { d: "M2 12h4" }],
    ["path", { d: "M18 12h4" }],
    ["path", { d: "M6 7v10" }],
    ["path", { d: "M18 7v10" }],
    ["path", { d: "M10 6h4v12h-4z" }],
];

/** A capacitor discharging: the time it takes sets where an object is drawn */
const discharge: CustomIcon = [
    ["path", { d: "M4 4v16h17" }],
    ["path", { d: "M4 6c2.5 7 7 10 16 10.5" }],
];

/** The reference sawtooth the positions of all objects are compared with */
const sawtooth: CustomIcon = [["path", { d: "M2 18 11 6v12l9-12v12h2" }]];

/** The mains voltage */
const sine: CustomIcon = [["path", { d: "M2 12c2-7 6-7 10 0s8 7 10 0" }]];

const knob: CustomIcon = [
    ["circle", { cx: "12", cy: "12", r: "8" }],
    ["path", { d: "m12 12 3.5-5" }],
];

const slider: CustomIcon = [
    ["path", { d: "M12 3v5" }],
    ["path", { d: "M12 14v7" }],
    ["path", { d: "M8 8h8v6H8z" }],
];

/** A key being pressed */
const button: CustomIcon = [
    ["path", { d: "M3 20h18" }],
    ["path", { d: "M6 20v-4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" }],
    ["path", { d: "M12 3v7" }],
    ["path", { d: "m9 7 3 3 3-3" }],
];

/** A unit with its knobs on the panel */
const unit: CustomIcon = [
    ["path", { d: "M4 7h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" }],
    ["circle", { cx: "8", cy: "12.5", r: "1.5" }],
    ["circle", { cx: "16", cy: "12.5", r: "1.5" }],
];

const cartridge: CustomIcon = [
    ["path", { d: "M6 3h12v13H6z" }],
    ["path", { d: "M9 16v5h6v-5" }],
    ["path", { d: "M10 7h4" }],
];

/** The ball sets off from the paddle */
const fromPaddle: CustomIcon = [
    ["path", { d: "M4 7v10" }],
    ["circle", { cx: "9", cy: "12", r: "2" }],
    ["path", { d: "M14 12h7" }],
    ["path", { d: "m18 9 3 3-3 3" }],
];

/** The paddle backs up to the edge of the screen, where the ball waits */
const fetchBall: CustomIcon = [
    ["circle", { cx: "4.5", cy: "12", r: "2" }],
    ["path", { d: "M20 7v10" }],
    ["path", { d: "M16 12h-6" }],
    ["path", { d: "m13 9-3 3 3 3" }],
];

/** The ball beside the screen */
const offScreen: CustomIcon = [
    ["path", { d: "M10 5h10a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" }],
    ["circle", { cx: "4", cy: "12", r: "2" }],
];

/** The ball leaves the paddle at the angle it came at */
const mirror: CustomIcon = [
    ["path", { d: "M5 4v16" }],
    ["path", { d: "M19 5 9 12l10 7" }],
];

/** Each part of the paddle sends the ball another way */
const segments: CustomIcon = [
    ["path", { d: "M5 3v4" }],
    ["path", { d: "M5 10v4" }],
    ["path", { d: "M5 17v4" }],
    ["path", { d: "m10 6 9-3" }],
    ["path", { d: "M10 12h10" }],
    ["path", { d: "m10 18 9 3" }],
];

/** A paddle on the move takes the ball along */
const motion: CustomIcon = [
    ["path", { d: "M5 11v10" }],
    ["path", { d: "M5 8V3" }],
    ["path", { d: "M2.5 5.5 5 3l2.5 2.5" }],
    ["path", { d: "m9 16 6-6" }],
    ["circle", { cx: "18", cy: "7", r: "2" }],
];

const wall: CustomIcon = [["path", { d: "M10 2h4v20h-4z" }]];

const holeWall: CustomIcon = [
    ["path", { d: "M10 2h4v6h-4z" }],
    ["path", { d: "M10 16h4v6h-4z" }],
    ["circle", { cx: "12", cy: "12", r: "1.5" }],
];

/** Holes in the barrier between the paddles */
const holeNet: CustomIcon = [
    ["path", { d: "M3 9v6" }],
    ["path", { d: "M21 9v6" }],
    ["path", { d: "M12 2v5" }],
    ["path", { d: "M12 11v2" }],
    ["path", { d: "M12 17v5" }],
];

/** The ball bounces off a line at the top */
const visibleLines: CustomIcon = [
    ["path", { d: "M3 4h18" }],
    ["path", { d: "M3 20h18" }],
    ["path", { d: "m6 15 6-9 6 9" }],
];

/** ...or off a border which isn't drawn */
const hiddenLines: CustomIcon = [
    ["path", { d: "M3 4h3" }],
    ["path", { d: "M10.5 4h3" }],
    ["path", { d: "M18 4h3" }],
    ["path", { d: "M3 20h3" }],
    ["path", { d: "M10.5 20h3" }],
    ["path", { d: "M18 20h3" }],
    ["path", { d: "m6 15 6-9 6 9" }],
];

/** A net crossed out the way Lucide's "off" icons are */
const noNet: CustomIcon = [
    ["path", { d: "M12 2v3" }],
    ["path", { d: "M12 10v4" }],
    ["path", { d: "M12 19v3" }],
    ["path", { d: "m4 4 16 16" }],
];

const netSolid: CustomIcon = [["path", { d: "M12 2v20" }]];

const netDashed: CustomIcon = [
    ["path", { d: "M12 2v3" }],
    ["path", { d: "M12 9v2" }],
    ["path", { d: "M12 15v2" }],
    ["path", { d: "M12 21v1" }],
];

/** A wall which takes up a part of the net's height */
const netPartial: CustomIcon = [
    ["path", { d: "M10 6h4v12h-4z" }],
    ["path", { d: "M12 2v0" }],
    ["path", { d: "M12 22v0" }],
];

const wallsTopBottom: CustomIcon = [
    ["path", { d: "M3 5h18" }],
    ["path", { d: "M3 19h18" }],
];

const wallsSides: CustomIcon = [
    ["path", { d: "M4 4v16" }],
    ["path", { d: "M20 4v16" }],
];

const wallsSidesGoals: CustomIcon = [
    ["path", { d: "M4 3v6" }],
    ["path", { d: "M4 15v6" }],
    ["path", { d: "M20 3v6" }],
    ["path", { d: "M20 15v6" }],
];

const wallsAll: CustomIcon = [["path", { d: "M3 5h18v14H3z" }]];

const wallsAllGoals: CustomIcon = [
    ["path", { d: "M3 9V5h18v4" }],
    ["path", { d: "M3 15v4h18v-4" }],
];

/** A pixel: a square a little bigger than the lines are thick, so that it holds its own */
const PIXEL = { "stroke-width": "2.8", "stroke-linecap": "square" };

/** The digit eight in the 3×5 pixels of a bitmap font, beside the one of seven segments */
const bitmapDigit: CustomIcon = [
    ["path", { d: "M8 4h.01", ...PIXEL }],
    ["path", { d: "M12 4h.01", ...PIXEL }],
    ["path", { d: "M16 4h.01", ...PIXEL }],
    ["path", { d: "M8 8h.01", ...PIXEL }],
    ["path", { d: "M16 8h.01", ...PIXEL }],
    ["path", { d: "M8 12h.01", ...PIXEL }],
    ["path", { d: "M12 12h.01", ...PIXEL }],
    ["path", { d: "M16 12h.01", ...PIXEL }],
    ["path", { d: "M8 16h.01", ...PIXEL }],
    ["path", { d: "M16 16h.01", ...PIXEL }],
    ["path", { d: "M8 20h.01", ...PIXEL }],
    ["path", { d: "M12 20h.01", ...PIXEL }],
    ["path", { d: "M16 20h.01", ...PIXEL }],
];

/** A light-emitting diode */
const led: CustomIcon = [
    ["path", { d: "M8 15V9a4 4 0 0 1 8 0v6" }],
    ["path", { d: "M6 15h12" }],
    ["path", { d: "M10 15v6" }],
    ["path", { d: "M14 15v4" }],
];

/** A Nixie tube showing a one */
const nixie: CustomIcon = [
    ["path", { d: "M7 21V8a5 5 0 0 1 10 0v13z" }],
    ["path", { d: "M12 9v8" }],
    ["path", { d: "m10.5 10.5 1.5-1.5" }],
];

/** Bars whose length is the score */
const bars: CustomIcon = [
    ["path", { d: "M4 4v16" }],
    ["path", { d: "M4 9h8" }],
    ["path", { d: "M4 15h15" }],
];

/** A paddle which isn't there anymore */
const paddleGone: CustomIcon = [
    ["path", { d: "M6 5v2" }],
    ["path", { d: "M6 11v2" }],
    ["path", { d: "M6 17v2" }],
    ["circle", { cx: "16", cy: "12", r: "2" }],
];

export const MARK_LOOKS: Record<MarkId, MarkLook> = {
    none: { sign: "–" },
    na: { sign: "·" },
    unknown: { icon: IconCircleHelp },
    other: { icon: IconCircleEllipsis },
    unclassified: { icon: IconCircleDashed },
    yes: { icon: IconCheck },
    number: { count: true },
    random: { icon: IconDices },
    tv: { icon: IconTv },

    tr: { icon: transistor },
    diode: { icon: diode },
    resistor: { icon: resistor },
    ttl: { letters: "TTL" },
    cmos: { letters: "CMOS" },
    rtl: { letters: "RTL" },
    chip: { icon: IconMicrochip },
    relay: { icon: contact },
    comparator: { icon: comparator },
    rc: { letters: "RC" },
    lc: { letters: "LC" },
    timer555: { letters: "555" },
    mono74121: { letters: "74121" },
    counter: { letters: "123" },
    crystal: { icon: crystal },
    oc: { letters: "OC" },
    tristate: { letters: "3S" },

    analog: { icon: discharge },
    saw: { icon: sawtooth },
    digital: { icon: IconBinary },
    scope: { icon: IconSquareActivity },

    pcb: { icon: IconCircuitBoard },
    perfboard: { icon: IconGrip },
    modules: { icon: IconBlocks },

    onDevice: { icon: unit },
    knob: { icon: knob },
    slider: { icon: slider },
    joystick: { icon: IconJoystick },
    button: { icon: button },
    switch: { icon: IconToggleLeft },
    coin: { icon: IconCoins },

    flip: { icon: IconArrowLeftRight },
    auto: { icon: IconHourglass },
    place: { icon: IconMapPin },
    fromPaddle: { icon: fromPaddle },
    fetch: { icon: fetchBall },
    through: { icon: IconChevronsRight },
    noStop: { icon: IconInfinity },
    reveal: { icon: IconEye },
    push: { icon: IconLogIn },
    hit: { icon: collision },
    fire: { icon: IconRocket },
    start: { icon: IconCirclePlay },
    manual: { icon: IconHand },

    offScreen: { icon: offScreen },
    hidden: { icon: IconEyeOff },
    stopped: { icon: IconPause },
    upDown: { icon: IconArrowUpDown },

    steps: { icon: IconSteps },
    speedAuto: { icon: IconTrendingUp },

    cartridge: { icon: cartridge },

    click: { icon: IconVolume1 },
    tone: { icon: IconMusic },
    noise: { icon: IconAudioWaveform },

    mirror: { icon: mirror },
    segments: { icon: segments },
    motion: { icon: motion },

    wall: { icon: wall },
    holeWall: { icon: holeWall },
    holeNet: { icon: holeNet },

    visibleLines: { icon: visibleLines },
    hiddenLines: { icon: hiddenLines },
    toggle: { icon: IconFlipVertical },
    estimate: { icon: IconTimer },

    noEffect: { icon: IconArrowRight },
    noNet: { icon: noNet },
    netSolid: { icon: netSolid },
    netDashed: { icon: netDashed },
    netPartial: { icon: netPartial },
    objects: { icon: IconSquare },

    wallsTopBottom: { icon: wallsTopBottom },
    wallsSides: { icon: wallsSides },
    wallsSidesGoals: { icon: wallsSidesGoals },
    wallsAll: { icon: wallsAll },
    wallsAllGoals: { icon: wallsAllGoals },
    overlay: { icon: IconLayers },

    maxScore: { count: true },
    mechanical: { icon: IconTally },
    sevenSegment: { icon: sevenSegment },
    bitmap: { icon: bitmapDigit },
    leds: { icon: led },
    nixie: { icon: nixie },
    bars: { icon: bars },
    clockChip: { icon: IconClock },
    hideInPlay: { icon: IconEyeOff },
    hideAtNet: { icon: IconTimerOff },
    outside: { icon: IconSquareArrowOut },
    contrast: { icon: IconContrast },

    endPaddles: { icon: paddleGone },
    endStop: { icon: IconCircleStop },
    endRestart: { icon: IconRotateCcw },
    endWinner: { icon: IconTrophy },
    endBlank: { icon: IconMonitorOff },
    endHit: { icon: IconSkull },
    explosion: { icon: IconBomb },

    gun: { icon: IconCrosshair },

    mainsSync: { icon: sine },
    thermistor: { icon: IconThermometer },
    adjust: { icon: IconSlidersVertical },

    odyssey: { icon: discharge },
    slipping: { icon: IconBinary },
    compare: { icon: IconEqual },

    bought: { icon: IconShoppingCart },
    filter: { icon: IconFunnel },
    colour: { icon: IconPalette },
    fmSound: { icon: IconVolume2 },
    videoOut: { icon: IconCable },

    battery: { icon: IconBatteryMedium },
    mains: { icon: IconPlug },
    unregulated: { icon: IconWaves },

    bugs: { icon: IconBug },
};

/** The sign of a value with an error, which isn't a letter like the other flags */
export const FLAG_BUG_ICON = IconBug;
