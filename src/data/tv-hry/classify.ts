/**
 * Abridges the values of the TV games' spreadsheet into marks (see marks.ts) for the comparison
 * of all games, where there's no room for the author's words.
 *
 * The values are free text, so each property has a function here which reads its wording.
 * These follow how the author groups the solutions, both in the commentary of each property and
 * by the colours of the cells. A value that's worded in a new way in a later version of the
 * spreadsheet ends up as "unclassified": it's shown as such, never as something it may not be,
 * and the build lists it (see matrix.server.ts).
 */
import type { MarkId, TvFlag, TvMark } from "./marks";

/** Another game whose value a value stands for: "(totéž)", "(kopie z Elektor 1975)" */
export type TvReference = "previous" | "elektor-1974" | "elektor-1975" | "base" | "odyssey";

export type TvClassified = {
    marks: TvMark[];
    ref?: TvReference;
    /** Flags set or held back whatever the wording of the value says */
    flags?: Partial<Record<TvFlag, boolean>>;
};

/** Gets the value in lower case. `null` leaves it to what any property may say. */
type Classifier = (text: string) => TvMark[] | TvClassified | null;

export type TvColumnGroup = "device" | "play" | "circuit" | "errors";

export type TvColumnDef = {
    /** Of the property, which comes from its name in the spreadsheet */
    slug: string;
    /** A name short enough for the heading of a narrow column */
    short: { cs: string; en: string };
    group: TvColumnGroup;
    classify: Classifier;
    /** The flags read from the wording of the values; all of them unless given */
    flags?: TvFlag[];
};

export const COLUMN_GROUPS: Record<TvColumnGroup, { cs: string; en: string }> = {
    device: { cs: "Přístroj", en: "The device" },
    play: { cs: "Hra očima hráče", en: "The game as played" },
    circuit: { cs: "Technické řešení", en: "The circuit" },
    errors: { cs: "", en: "" },
};

const mark = (id: MarkId, text?: string | number): TvMark =>
    text === undefined || text === "" ? [id] : [id, String(text)];

/** A count, which goes without saying when it's one */
const counted = (id: MarkId, count: string | number | undefined): TvMark =>
    mark(id, String(count ?? 1) === "1" ? undefined : count);

const NONE: TvMark[] = [["none"]];
const OTHER: TvMark[] = [["other"]];
const UNKNOWN: TvMark[] = [["unknown"]];

/** "není", "nejsou (používá se overlay)", but not "není – jiný princip hry" */
const isNone = (text: string): boolean =>
    /^\(?(není|nejsou)(?!\p{L})/u.test(text) && !/jiný princip hry/.test(text);

const range = (from: string, to?: string): string => (to ? `${from}–${to}` : from);

/**
 * The marks whose wording is found in the text, in the order they come up in it: the author
 * names the main solution first.
 */
function found(text: string, wordings: [MarkId, RegExp][], limit = 2): TvMark[] | null {
    const marks = wordings
        .map(([id, wording]) => ({ id, at: text.search(wording) }))
        .filter(({ at }) => at >= 0)
        .sort((a, b) => a.at - b.at)
        .slice(0, limit)
        .map(({ id }) => mark(id));
    return marks.length ? marks : null;
}

/** "32 / 33 / 0 +1 tyristor, tranzistory, analog", "6 / 3 / 66 (TTL), digital" */
const technology: Classifier = (text) => {
    if (/\(totéž\)|kopie z elektor/.test(text)) return null;
    const marks: TvMark[] = [];
    const digital = /digital/.test(text);
    // Diodes / transistors / integrated circuits
    const counts = text.match(/(\d+)\s*\/\s*\+?(\d+)(?:\+\d+)?\s*\/\s*\+?(\d+)/);
    const chips = counts ? Number(counts[3]) : undefined;

    if (/osciloskop/.test(text)) marks.push(["scope"]);
    else if (/analog/.test(text)) marks.push(/pila/.test(text) ? ["saw"] : ["analog"]);
    // A circuit without any chips can't be anything else
    else if (!digital && chips === 0) marks.push(["analog"]);
    if (digital) marks.push(["digital"]);

    if (/pmos|nmos/.test(text)) marks.push(["chip"]);
    else if (/cmos/.test(text)) marks.push(["cmos"]);
    else if (/rtl/.test(text)) marks.push(["rtl"]);
    // A handful of chips among dozens of transistors don't make it a TTL design
    else if (/ttl/.test(text))
        marks.push(/tranzistor/.test(text) && chips !== undefined && chips <= 3 ? ["tr"] : ["ttl"]);
    else if (/elektromechanika/.test(text)) marks.push(["relay"]);
    else if (/tranzistor/.test(text) || chips === 0) marks.push(["tr"]);
    return marks.length ? marks : null;
};

/** "Moduly", "4 univerzální desky", "hlavní deska, přední panel (+zdroj a modulátor)" */
const construction: Classifier = (text) => {
    if (/^neuvedeno/.test(text)) return UNKNOWN;
    if (/^modul/.test(text)) return [["modules"]];
    if (!/desk|desek/.test(text)) return null;
    const count =
        text.match(/^(\d+)\s+(?:univerz\S*\s+)?des/)?.[1] ??
        (/hlavní deska, přední panel|původní \+ doplňková/.test(text) ? 2 : 1);
    return [counted(/univerz|zadrátovaný prototyp/.test(text) ? "perfboard" : "pcb", count)];
};

/** "Ovladače, 2 pot. (posuvné): Svisle, vodorovně; 1 tlačítko: podání" */
const controls: Classifier = (text) => {
    if (/jako elektor 1975/.test(text)) {
        return { marks: [], ref: "elektor-1975", flags: { note: true } };
    }
    const marks: TvMark[] = [];
    if (/^na přístroji/.test(text)) marks.push(["onDevice"]);

    const pots = text.match(/(\d)(?:-(\d))?(?:\+\d)?\s*pot/);
    if (/analogový joystick/.test(text)) marks.push(["joystick"]);
    else if (pots)
        marks.push(counted(/posuvn/.test(text) ? "slider" : "knob", range(pots[1], pots[2])));
    else if (/páčky/.test(text)) marks.push(["switch"]);

    // "1 urychlovací tlačítko „SLAM“, 1 společné tlačítko podání", "1+4 tlač. FIRE"
    const buttons = [...text.matchAll(/(\d)(?:([-+])(\d))?\s+(?:\S+\s+)?tlač/g)];
    if (buttons.length === 1) {
        const [, count, sign, more] = buttons[0];
        marks.push(
            counted(
                "button",
                sign === "-" ? range(count, more) : count + (sign ?? "") + (more ?? ""),
            ),
        );
    } else if (buttons.length) {
        marks.push(
            counted(
                "button",
                buttons.reduce((sum, button) => sum + Number(button[1]), 0),
            ),
        );
    } else if (/tlačítk/.test(text)) {
        marks.push(["button"]);
    }
    if (/mincí/.test(text)) marks.push(["coin"]);
    return marks.length ? marks : null;
};

/** "Tlačítko přepne směr míče", "Automaticky po 1.5 sec. z pozice poblíž střed. sítě" */
const serve: Classifier = (text) => {
    if (/podání není/.test(text)) return [["start"]];
    if (/jen 1 život|vystřelení|výstřel|odpálení míčku tlačítkem/.test(text)) return [["fire"]];
    if (/ruční vrácení/.test(text)) return [["manual"]];
    if (/bez zastavení hry|nezastavuje/.test(text)) return [["noStop"]];
    if (/letí znovu stejným směrem/.test(text)) return [["through"]];
    if (/posune pálku|zajetím pálky/.test(text)) return [["fetch"]];
    if (/^z pálky/.test(text)) return [["fromPaddle"]];
    if (/posune míč z autu/.test(text)) return [["push"]];
    if (/zviditelní míč/.test(text)) return [["reveal"]];

    const marks: TvMark[] = [];
    if (/přepne (se )?směr/.test(text)) marks.push(["flip"]);
    if (/automat/.test(text)) marks.push(["auto"]);
    if (/proletí okraji/.test(text)) marks.push(["through"]);
    if (
        /určené místo|centruje|resetuje míč na střed|výkop ze středu|z horního rohu|v 1\/2 výšky|poblíž střed/.test(
            text,
        )
    )
        marks.push(["place"]);
    if (/odpálením pálkou|odpálit pálkou/.test(text)) marks.push(["hit"]);
    return marks.length ? marks.slice(0, 3) : null;
};

/** "Bez omezení (mimo obraz), nebo zhasíná", "Pohyb nahoru/dolů na okraji obrazu" */
const afterGoal: Classifier = (text) => {
    if (/nezastavuje/.test(text)) return [["noStop"]];
    if (/^neuvedeno/.test(text)) return UNKNOWN;
    // The games of the book without a ball
    if (/střela|kůň|padouch|útočníci/.test(text)) return OTHER;
    const marks: TvMark[] = [];
    if (/mimo obraz/.test(text)) marks.push(["offScreen"]);
    if (/pohyb nahoru\/dolů/.test(text)) marks.push(["upDown"]);
    if (/v ½ výšky/.test(text)) marks.push(["place"]);
    // Not "po chvilkovém zhasnutí míče"
    if (/zhasnut[ýé]|zhasíná|nezobrazen/.test(text)) marks.push(["hidden"]);
    if (/zastaven|zmrazen/.test(text)) marks.push(["stopped"]);
    return marks.length ? marks.slice(0, 2) : null;
};

/** "Plynule potenciometrem", "Přepínačem 4 stupně (digitálně)" */
const speed: Classifier = (text) => {
    if (isNone(text)) return NONE;
    if (/letadl|binárně/.test(text)) return OTHER;
    const marks: TvMark[] = [];
    if (/potenciometr/.test(text)) {
        marks.push(counted("knob", /dvěma|2x|2 potenciometry/.test(text) ? 2 : 1));
    }
    const steps = text.match(/(\d) (?:stupně|rychlostí)/);
    if (steps) marks.push(mark("steps", steps[1]));
    if (/roste|automatický režim/.test(text)) marks.push(["speedAuto"]);
    if (/náhodn/.test(text)) marks.push(["random"]);
    if (/urychlení tlačítkem/.test(text)) marks.push(["button"]);
    return marks.length ? marks : null;
};

/** "1-2", "2 (s doplňky 1-2)", "XD8000:2, XD8000A:1-2" */
const players: Classifier = (text) => {
    if (/xd8000a/.test(text)) return { marks: [mark("number", "1–2")], flags: { note: true } };
    const count = text.match(/(\d)(?:\s*[-–]\s*(\d))?/);
    return count ? [mark("number", range(count[1], count[2]))] : null;
};

/** "3 (Fotbal, Tenis, Díra ve zdi), otočným přepínačem", "5 přepínačů, až 32 kombinací" */
const games: Classifier = (text) => {
    if (/zásuvné moduly/.test(text)) return [["cartridge"]];
    const count = /xd8000a/.test(text)
        ? "1–2"
        : (text.match(/až (\d+) kombinací/)?.[1] ??
          text.match(/zřejmě (\d+\+?) her/)?.[1] ??
          text.match(/(?:uváděno|varianty|popisuje jen) (\d+)/)?.[1] ??
          text.match(/^(\d+(?:\+\d+)*\+?)/)?.[1]);
    if (!count) return null;
    const marks: TvMark[] = [mark("number", count)];
    if (/tlač/.test(text)) marks.push(["button"]);
    else if (/cartridge/.test(text)) marks.push(["cartridge"]);
    else if (/přepínač|spínač/.test(text)) marks.push(["switch"]);
    return { marks, flags: /xd8000a/.test(text) ? { note: true } : undefined };
};

/** "3 tóny digitálně (Hit 492Hz, …)", "Cvakání od změny směru míče (derivační článek)" */
const sound: Classifier = (text) => {
    if (/^(zvuk )?není/.test(text)) return NONE;
    const marks: TvMark[] = [];
    const tones = text.match(/(\d)\s+(?:přerušované\s+)?(?:tón|zvuk)/);
    if (tones) marks.push(counted("tone", tones[1]));
    else if (/tón|pípnutí|pípání|cinknutí|klapání/.test(text)) marks.push(["tone"]);
    else if (/cvak/.test(text)) marks.push(["click"]);
    else if (/rachot|šum/.test(text)) marks.push(["noise"]);
    else return null;
    if (/do (audio části )?televizoru|ve zvuku televizoru/.test(text)) marks.push(["tv"]);
    return marks;
};

/** "Míč svisle řízen hráči, odráží se jen vodorovně", "Náhodně (oscilátor), 2 možnosti" */
const paddleBounce: Classifier = (text) => {
    if (/^není, puk řízen/.test(text)) return [["manual"]];
    if (isNone(text)) return NONE;
    if (/i zde tlačítkem|^volba směru tlačítkem/.test(text)) return [["button"]];
    // A shot takes over the motion of the plane which fires it
    if (/letadla/.test(text)) return [["motion"]];
    if (/předvolby/.test(text)) return OTHER;
    const marks = found(text, [
        ["manual", /řízen (střídavě )?hráči/],
        ["mirror", /beze? změn úhlu|překlápí směr/],
        ["segments", /místa (odrazu )?na pálce/],
        ["motion", /dle pohybu pálky/],
        ["random", /náhodn/],
    ]);
    // The ball bounces off every side of every object
    return marks && /od všeh stran/.test(text) ? { marks, flags: { note: true } } : marks;
};

/** "Diody", "TTL hradla, vliv dle čítače délky pálky" */
const collisions: Classifier = (text) => {
    if (/mechanický kontakt/.test(text)) return [["relay"]];
    if (/komparátor/.test(text)) return [["comparator"]];
    if (/analogová suma/.test(text)) return [["resistor"]];
    if (/^diody/.test(text)) return [["diode"]];
    if (/^cmos/.test(text)) return [["cmos"]];
    if (/^ttl/.test(text)) return [["ttl"]];
    if (/pmos|nmos/.test(text)) return [["chip"]];
    return null;
};

/** "Stěna s dírou místo levé pálky, ovládána oběma hráči" */
const holeInWall: Classifier = (text) => {
    if (/stěna s dírou/.test(text)) return [["holeWall"]];
    if (/ve středové bariéře/.test(text)) return [["holeNet"]];
    if (/^stěna místo/.test(text)) return [["wall"]];
    return isNone(text) ? NONE : null;
};

/** "Od viditelných čar nahoře/dole", "VSYNC + zpožděný VSYNC (skrytá horní čára)" */
const topBottom: Classifier = (text) => {
    if (/odhad/.test(text)) return [["estimate"]];
    if (/překlápění (směru míče )?každým dotykem/.test(text)) return [["toggle"]];
    if (/časově omezen|pohyb 16 směry/.test(text)) return OTHER;
    if (/(?<!ne)viditeln/.test(text)) return [["visibleLines"]];
    if (/neviditeln|skryt|mimo hřiště|vsync/.test(text)) return [["hiddenLines"]];
    return isNone(text) ? NONE : null;
};

/** "Bez ovlivnění", "Náhodně, při fotbalu bez ovlivnění" */
const netDeflection: Classifier = (text) => {
    if (/není síť|^není$/.test(text)) return [["noNet"]];
    if (/odrazy od všech|pohyb 16 směry/.test(text)) return OTHER;
    return found(text, [
        ["noEffect", /bez ovlivnění/],
        ["random", /náhodn/],
        ["wall", /stěna/],
    ]);
};

/** "Horní+dolní čára", "4 čáry (bez přesahů), otvory hokej. branek" */
const walls: Classifier = (text) => {
    if (/overlay/.test(text)) return [["overlay"]];
    if (isNone(text)) return NONE;
    if (/^4 /.test(text)) return [[/otvory/.test(text) ? "wallsAllGoals" : "wallsAll"]];
    if (/levý\+pravý/.test(text))
        return [[/s otvory/.test(text) ? "wallsSidesGoals" : "wallsSides"]];
    if (/horní\+dolní/.test(text)) return [["wallsTopBottom"]];
    if (/přerušovaná spodní čára/.test(text)) return OTHER;
    return null;
};

const NO_SCORE = /^není skóre|^skóre není/;
/** The score of this game came out later, as an article of its own */
const SCORE_LATER = /^avizováno/;

/** "Dotek HBLANK, technicky 0-19 bodů, omezeno na 11 či 15." */
const scoreCounting: Classifier = (text) => {
    if (NO_SCORE.test(text)) return NONE;
    if (SCORE_LATER.test(text))
        return { marks: [mark("maxScore", 99)], flags: { extension: true } };
    if (/mechanickými kontakty/.test(text)) return [["mechanical"]];
    if (/modul skóre není/.test(text)) return UNKNOWN;
    const limit =
        text.match(/omezeno na (?:\d+ či )?(\d+)/)?.[1] ??
        [...text.matchAll(/(?<!\d)0+-(\d+)/g)].at(-1)?.[1];
    if (limit) {
        const marks: TvMark[] = [mark("maxScore", limit)];
        if (/pokusů o podání tlačítkem/.test(text)) marks.push(["button"]);
        return marks;
    }
    return /lze doplnit|počty bodů/.test(text) ? [["yes"]] : null;
};

/** "Číslice přes 7-segment (dekodér 7448 a hradla)", "Číslice bitmapa 3x5, ROM" */
const scoreDisplay: Classifier = (text) => {
    if (NO_SCORE.test(text)) return NONE;
    const marks = found(
        text,
        [
            ["sevenSegment", /7-segment/],
            ["bitmap", /bitmapa/],
            ["leds", /(?<!\p{L})led(?!\p{L})/u],
            ["nixie", /digitron/],
            ["mechanical", /mechanick/],
            ["bars", /čáry pod hřištěm|poloha čárky/],
            ["clockChip", /5841/],
        ],
        3,
    );
    if (marks && SCORE_LATER.test(text)) return { marks, flags: { extension: true } };
    // "Údajně číslice na obrazovce přes 7-segment, avšak návod není v článku uveden"
    return marks && /^údajně/.test(text) ? { marks, flags: { uncertain: true } } : marks;
};

/** "Zhasnutí skóre při podání míče (zobrazeno jen při zastavené hře)" */
const scoreHiding: Classifier = (text) => {
    if (NO_SCORE.test(text)) return [["na"]];
    if (SCORE_LATER.test(text)) return UNKNOWN;
    if (/při podání míče/.test(text)) return [["hideInPlay"]];
    if (/průchod\S* míče sítí/.test(text)) return [["hideAtNet"]];
    if (/mimo hrací plochu/.test(text)) return [["outside"]];
    if (/černé číslice/.test(text)) return [["contrast"]];
    return /není/.test(text) ? NONE : null;
};

/** "Po 11/15 bodech, režim ATRACT (létá míč bez pálek a zvuku)" */
const gameOver: Classifier = (text) => {
    if (isNone(text)) return NONE;
    return found(text, [
        ["endHit", /zhasl|chycen|sestřelen|zasažený hráč/],
        ["explosion", /výbuch/],
        ["endPaddles", /atract|zmizí pálka|funkci pálek/],
        ["endBlank", /zhasnutí celé hry/],
        ["endWinner", /obarví skóre/],
        ["endRestart", /restart hry od|auto-restart/],
        ["endStop", /již není míč|zastaven pohyb|nelze vhodit/],
    ]);
};

/** "Ano, přítomnost světla jen zhasne míč nebo pálku (podle hry)" */
const lightGun: Classifier = (text) => {
    if (/^ano|^od pp05/.test(text)) return [["gun"]];
    return isNone(text) ? NONE : null;
};

/** "Oscilátor 2 tranzistory, kompenzace termistorem", "Krystalový oscilátor (14MHz /2), čítače" */
const sync: Classifier = (text) => {
    if (isNone(text)) return NONE;
    if (/^odběr signálů z televizoru/.test(text)) return [["tv"]];
    if (/^z ac/.test(text)) return [["mainsSync"]];
    const marks: TvMark[] = [];
    if (/^(alternativa: )?krystal|nezávislý na ac/.test(text)) marks.push(["crystal"]);
    else if (/^lc oscilátor/.test(text)) marks.push(["lc"]);
    else if (/oscilátor s 555/.test(text)) marks.push(["timer555"]);
    else if (/oscilátor 2 tranz/.test(text)) marks.push(["tr"]);
    else if (/rc/.test(text)) marks.push(["rc"]);
    else if (/^čítač/.test(text)) marks.push(["counter"]);
    else return null;
    // A crystal always comes with counters; with a cheap oscillator they're worth a mention
    if (/^(rc|lc)$/.test(marks[0][0]) && /čítač/.test(text)) marks.push(["counter"]);
    if (/termistor/.test(text) && !/bez (tepl\. )?kompenz/.test(text)) marks.push(["thermistor"]);
    if (/ruční seřízení/.test(text)) marks.push(["adjust"]);
    return marks;
};

/** "Dioda, RC, tranzistor [styl Odyssey]", "Analogově, komparátor proti pile (LM339)" */
const position: Classifier = (text) => {
    if (/puk řízen přímo joystickem/.test(text)) return [["scope"]];
    if (/náhodné číslo|bitmapové sprites/.test(text)) return OTHER;
    // The chips of TESLA time each object with a capacitor of its own
    if (/mas60/.test(text)) return [["analog"]];
    const marks: TvMark[] = [];
    const odyssey = /styl odyssey|podobné odyssey/.test(text);
    if (odyssey) marks.push(["odyssey"]);
    if (/555/.test(text)) marks.push(["timer555"]);
    // Not the sawtooth the makers of Odyssey once tried: "refer. pilou"
    if (/proti pile|„pila“|lokální pila/.test(text)) marks.push(["saw"]);
    if (!marks.length && /rc/.test(text)) marks.push(["rc"]);
    if (/slip/.test(text)) marks.push(["slipping"]);
    else if (/xor komparátor/.test(text)) marks.push(["compare"]);
    else if (/z čítače|z hodin/.test(text)) marks.push(["counter"]);
    return marks.length ? marks.slice(0, 2) : null;
};

/** "Derivační RC článek a TTL invertory", "Čítače; jen šířka pálky má MKO (74121)" */
const size: Classifier = (text) => {
    if (isNone(text)) return NONE;
    if (/bitmapové sprites/.test(text)) return OTHER;
    return found(text, [
        ["rc", /rc/],
        ["counter", /čítač/],
        ["mono74121", /74121/],
        ["timer555", /555/],
        ["comparator", /komparátor/],
        ["tr", /^tranzistorový/],
    ]);
};

/** "V objektu kolektory tranzistorů, celkově diody" */
const videoMixing: Classifier = (text) => {
    if (isNone(text)) return NONE;
    // An RTL gate is but a transistor with resistors, as the author notes
    if (/^rtl/.test(text)) return [["rtl"]];
    return found(text, [
        ["tr", /tranzist/],
        ["diode", /diod/],
        ["ttl", /ttl/],
        ["cmos", /cmos/],
        ["resistor", /odpor/],
        ["oc", /otev\S*\s+kolektor/],
        ["tristate", /3-stav/],
        ["chip", /mas60/],
    ]);
};

/** "S diodou, výstupní filtr, volba kanálu", "Nelinearitou tranzistoru" */
const modulator: Classifier = (text) => {
    // Of a game between two others whose modulators are both built on a transistor
    if (/^stejné, bez doladění/.test(text)) return [["tr"]];
    if (/^\(?(zakrytý|přítomen, bez)/.test(text)) return UNKNOWN;
    if (/osciloskop/.test(text)) return [["scope"]];
    const marks: TvMark[] = [];
    if (/hotov|certifikovaný výrobek/.test(text)) marks.push(["bought"]);
    if (/^není \(|dovnitř televizoru/.test(text)) marks.push(["tv"]);
    if (!marks.length) {
        if (/diod/.test(text)) marks.push(["diode"]);
        else if (/tranzist|nelinearitou/.test(text)) marks.push(["tr"]);
        else return null;
    }
    if (/(?<!bez )výstupní filtr/.test(text)) marks.push(["filter"]);
    if (/\+barva/.test(text)) marks.push(["colour"]);
    if (/fm modul/.test(text)) marks.push(["fmSound"]);
    if (/výstup videosignálu/.test(text)) marks.push(["videoOut"]);
    return marks.slice(0, 2);
};

/** "Baterie 9V (nestabilizováno)", "Ze sítě, stabilizace 5V (7805)" */
const power: Classifier = (text) => {
    if (/^\(?neuvedeno/.test(text)) return UNKNOWN;
    if (/zevnitř televizoru/.test(text)) return [["tv"]];
    // What the early versions of a game had is beside the point
    const marks = found(text.replace(/\(rané verze.*$/, ""), [
        ["battery", /bateri/],
        ["mains", /ze sítě|síťov|síť\./],
    ]);
    // Regulated power is the rule, so it's the lack of it which gets a mark
    if (marks && /nestabilizováno|bez stabilizace/.test(text)) marks.push(["unregulated"]);
    return marks;
};

/** "Přerušovaná, odvozena přímo z čítačů hodin", "Jen 1 složka – svislý pruh" */
const net: Classifier = (text) => {
    if (/overlay/.test(text)) return [["overlay"]];
    if (isNone(text)) return [["noNet"]];
    return found(text, [
        ["netSolid", /souvisl|plná|svislý pruh/],
        ["netDashed", /přerušovan|proužkovan/],
        ["netPartial", /zeď/],
        ["objects", /překážk|cíl|čtverec/],
    ]);
};

/** "4 chyby", "17+ chyb (+dodatky 2 nové)", "Chyba v zobrazení číslic" */
const errors: Classifier = (text) => {
    const count = text.match(/^(\d+)(?:-(\d+))?(\+)?\s+chyb/);
    if (count) return [mark("bugs", range(count[1], count[2]) + (count[3] ?? ""))];
    return /chyba|opravy|podivný/.test(text) ? [["bugs"]] : OTHER;
};

/**
 * The columns of the comparison, in the order of the spreadsheet's rows, but for the net: how
 * it's drawn comes before what it does to the ball, rather than among the circuits. Properties
 * told in whole sentences (the game's inspiration, notes and sources) are left to the games'
 * pages.
 */
export const COLUMNS: TvColumnDef[] = [
    {
        slug: "pocet-d-t-io-hlavni-technologie",
        short: { cs: "Technologie", en: "Technology" },
        group: "device",
        classify: technology,
    },
    {
        slug: "konstrukce",
        short: { cs: "Konstrukce", en: "Construction" },
        group: "device",
        classify: construction,
    },
    {
        slug: "ovladani",
        short: { cs: "Ovládání", en: "Controls" },
        group: "play",
        classify: controls,
    },
    {
        slug: "podani-mice",
        short: { cs: "Podání míče", en: "Serve" },
        group: "play",
        classify: serve,
    },
    {
        slug: "poloha-mice-po-golu",
        short: { cs: "Míč po gólu", en: "Ball after a goal" },
        group: "play",
        classify: afterGoal,
    },
    {
        slug: "volba-rychlosti",
        short: { cs: "Volba rychlosti", en: "Speed" },
        group: "play",
        classify: speed,
    },
    {
        slug: "pocet-hracu",
        short: { cs: "Počet hráčů", en: "Players" },
        group: "play",
        classify: players,
    },
    {
        slug: "pocet-a-zpusob-volby-her",
        short: { cs: "Počet a volba her", en: "Games" },
        group: "play",
        classify: games,
    },
    { slug: "zvuk", short: { cs: "Zvuk", en: "Sound" }, group: "play", classify: sound },
    {
        slug: "odraz-od-palky",
        short: { cs: "Odraz od pálky", en: "Paddle bounce" },
        group: "play",
        classify: paddleBounce,
    },
    {
        slug: "detekce-kolizi",
        short: { cs: "Detekce kolizí", en: "Collisions" },
        group: "play",
        classify: collisions,
    },
    {
        slug: "alternativa-s-inverznimi-objekty",
        short: { cs: "Díra ve zdi", en: "Hole in the wall" },
        group: "play",
        classify: holeInWall,
    },
    {
        slug: "odraz-nahore-dole",
        short: { cs: "Odraz nahoře/dole", en: "Top/bottom bounce" },
        group: "play",
        classify: topBottom,
    },
    {
        slug: "generator-stredove-site-cary",
        short: { cs: "Středová síť", en: "Net" },
        group: "play",
        classify: net,
    },
    {
        slug: "zmena-smeru-na-siti",
        short: { cs: "Směr na síti", en: "Net deflection" },
        group: "play",
        classify: netDeflection,
    },
    {
        slug: "mantinely",
        short: { cs: "Mantinely", en: "Walls" },
        group: "play",
        classify: walls,
    },
    {
        slug: "pocitani-skore",
        short: { cs: "Počítání skóre", en: "Score counting" },
        group: "play",
        classify: scoreCounting,
    },
    {
        slug: "zobrazeni-skore",
        short: { cs: "Zobrazení skóre", en: "Score display" },
        group: "play",
        classify: scoreDisplay,
    },
    {
        slug: "skryvani-skore",
        short: { cs: "Skrývání skóre", en: "Score hiding" },
        group: "play",
        classify: scoreHiding,
    },
    {
        slug: "konec-hry",
        short: { cs: "Konec hry", en: "Game over" },
        group: "play",
        classify: gameOver,
    },
    {
        slug: "svetelna-puska",
        short: { cs: "Světelná puška", en: "Light gun" },
        group: "play",
        classify: lightGun,
    },
    {
        slug: "zdroj-horizontalni-synchronizace",
        short: { cs: "Horiz. synchronizace", en: "Horizontal sync" },
        group: "circuit",
        classify: sync,
    },
    {
        slug: "zdroj-vertikalni-synchronizace",
        short: { cs: "Vert. synchronizace", en: "Vertical sync" },
        group: "circuit",
        classify: sync,
    },
    {
        slug: "zpozdeni-dle-polohy-objektu",
        short: { cs: "Poloha objektů", en: "Object position" },
        group: "circuit",
        classify: position,
    },
    {
        slug: "delka-pulsu-objektu",
        short: { cs: "Rozměr objektů", en: "Object size" },
        group: "circuit",
        classify: size,
    },
    {
        slug: "slouceni-videosignalu",
        short: { cs: "Sloučení videa", en: "Video mixing" },
        group: "circuit",
        classify: videoMixing,
    },
    {
        slug: "vystupni-modulator",
        short: { cs: "Modulátor", en: "Modulator" },
        group: "circuit",
        classify: modulator,
    },
    {
        slug: "napajeci-zdroj",
        short: { cs: "Napájení", en: "Power" },
        group: "circuit",
        classify: power,
    },
    {
        slug: "orientacni-pocty-chyb",
        short: { cs: "Počet chyb", en: "Errors" },
        group: "errors",
        classify: errors,
        // The count of errors is the mark itself
        flags: ["uncertain"],
    },
];

const WORD = (words: string) => new RegExp(`(?<!\\p{L})(?:${words})(?!\\p{L})`, "u");

/** How the wording of a value tells what its marks leave out */
const FLAG_WORDINGS: Record<TvFlag, RegExp> = {
    uncertain: new RegExp(
        `\\?|${WORD("zřejmě|asi|pravděpodobně|možná|nejasn\\p{L}*").source}`,
        "u",
    ),
    extension: /rozšířen[íi]|rozšiřiteln|s doplňk|doplněk|lze doplnit|volitelně/,
    note: /alternativ|případně|podle hry|dle (konkrétní )?hry|podle verze|při (fotbalu|hokeji|odbíjené|košíkové|hře|jedné z her)|jiným zacházením/,
    // Not "chybí" (is missing), nor the errors a circuit gets rid of
    bug: new RegExp(
        `(?<!eliminuje )${WORD("chyb(?:a|u|y|ou|ami|ě)").source}|nefunkční|nezdařen[ýá] (?:pokus|xor)|podezřel|podivn`,
        "u",
    ),
};

const REFERENCES: [TvReference, RegExp][] = [
    ["elektor-1974", /kopie z elektor\S* 1974/],
    ["elektor-1975", /kopie z elektor\S* 1975/],
    ["previous", /^\(?(totéž|stejn[éý])|\(totéž\)/],
    ["base", /^\(?(neliší se|zřejmě stejný)/],
    ["odyssey", /^dle odyssey/],
];

/**
 * Asides on a value come in sentences of their own: "Zvuk není. (Doplněk VM5 údajně měl zvuk
 * modulovaný do televizoru.)" A doubt or an extension mentioned there isn't about the value.
 */
const ASIDES = /(?<=\.)\s+(?=\(?\p{Lu})/u;

/** Abridges a value of a property, as written in the spreadsheet */
export function classify(column: TvColumnDef, value: string): TvClassified & { flags: TvFlag[] } {
    const written = value.replace(/\s+/g, " ").trim();
    const text = written.toLowerCase();
    const lead = written.split(ASIDES)[0].toLowerCase();
    const own = column.classify(text);
    let result: TvClassified;
    if (own) {
        result = Array.isArray(own) ? { marks: own } : own;
    } else {
        const ref = REFERENCES.find(([, wording]) => wording.test(text))?.[0];
        if (ref) result = { marks: [], ref };
        else if (/jiný princip hry/.test(text)) result = { marks: [["na"]] };
        else if (/^\(?neuvedeno\)?$/.test(text)) result = { marks: UNKNOWN };
        else result = { marks: [["unclassified"]] };
    }

    // What isn't known can't be any less certain
    const known = result.marks.some(([id]) => id !== "unknown" && id !== "na") || !!result.ref;
    const flags = (Object.keys(FLAG_WORDINGS) as TvFlag[]).filter(
        (flag) =>
            result.flags?.[flag] ??
            ((known || flag !== "uncertain") &&
                (column.flags?.includes(flag) ?? true) &&
                // An error is worth a flag wherever the author mentions it
                FLAG_WORDINGS[flag].test(flag === "bug" ? text : lead)),
    );
    return { ...result, flags };
}
