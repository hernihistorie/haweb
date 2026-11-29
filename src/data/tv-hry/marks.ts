/**
 * The vocabulary of the comparison of all TV games (/projects/tv-hry/comparison/), where the
 * values of the spreadsheet are abridged into marks: an icon or a few letters for each kind of
 * solution. What a value gets is decided in classify.ts, and how a mark looks in
 * src/routes/projects/tv-hry/markLooks.ts.
 *
 * A mark says the same in every column it's used in, so its label has to stand on its own.
 */
export const MARKS = {
    // Any property
    none: { cs: "není", en: "none" },
    na: { cs: "netýká se – jiný princip hry", en: "not applicable – a different kind of game" },
    unknown: { cs: "neuvedeno či nezjištěno", en: "not stated or not examined" },
    other: {
        cs: "jiné, ojedinělé řešení (viz text)",
        en: "another, unique solution (see the text)",
    },
    unclassified: { cs: "zatím nezařazeno (viz text)", en: "not classified yet (see the text)" },
    yes: { cs: "ano", en: "yes" },
    number: { cs: "počet", en: "count" },
    random: { cs: "náhodně", en: "at random" },
    tv: {
        cs: "přes televizor (napojení na jeho obvody)",
        en: "through the TV set (wired into it)",
    },

    // Parts and technologies
    tr: { cs: "tranzistory (diskrétní obvod)", en: "transistors (a discrete circuit)" },
    diode: { cs: "diody", en: "diodes" },
    resistor: { cs: "odpory (analogový součet)", en: "resistors (an analogue sum)" },
    ttl: { cs: "logika TTL", en: "TTL logic" },
    cmos: { cs: "logika CMOS", en: "CMOS logic" },
    rtl: { cs: "logika RTL", en: "RTL logic" },
    chip: { cs: "zákaznický čip (PMOS/NMOS)", en: "a custom chip (PMOS/NMOS)" },
    relay: { cs: "elektromechanika (relé, kontakty)", en: "electromechanics (relays, contacts)" },
    comparator: { cs: "analogové komparátory", en: "analogue comparators" },
    rc: { cs: "RC článek", en: "an RC network" },
    lc: { cs: "LC oscilátor", en: "an LC oscillator" },
    timer555: { cs: "časovač 555", en: "a 555 timer" },
    mono74121: { cs: "monostabilní obvod 74121", en: "a 74121 monostable" },
    counter: { cs: "čítače", en: "counters" },
    crystal: { cs: "krystalový oscilátor", en: "a crystal oscillator" },
    oc: { cs: "otevřené kolektory", en: "open collectors" },
    tristate: { cs: "třístavový budič", en: "a tri-state buffer" },

    // The main technology
    analog: {
        cs: "analogově: časovací články pro každý objekt zvlášť",
        en: "analogue: a timing network for each object",
    },
    saw: { cs: "analogově: referenční pila", en: "analogue: a reference sawtooth" },
    digital: { cs: "digitálně: čítače hodinových impulsů", en: "digital: counting clock pulses" },
    scope: { cs: "osciloskop místo televizoru", en: "an oscilloscope instead of a TV set" },

    // Construction
    pcb: { cs: "desky plošných spojů", en: "printed circuit boards" },
    perfboard: {
        cs: "univerzální či ručně drátované desky",
        en: "prototyping or hand-wired boards",
    },
    modules: { cs: "výměnné moduly", en: "plug-in modules" },

    // Controls
    onDevice: { cs: "ovládání přímo na přístroji", en: "controls on the unit itself" },
    knob: { cs: "potenciometr", en: "potentiometer" },
    slider: { cs: "posuvný potenciometr", en: "slide potentiometer" },
    joystick: { cs: "analogový joystick", en: "an analogue joystick" },
    button: { cs: "tlačítko", en: "button" },
    switch: { cs: "přepínač", en: "a switch" },
    coin: { cs: "start hry mincí", en: "started with a coin" },

    // Serving the ball
    flip: { cs: "tlačítko přepne směr míče", en: "a button flips the ball's direction" },
    auto: { cs: "automaticky, s prodlevou", en: "automatic, after a delay" },
    place: {
        cs: "míč na určené místo (střed, roh, čára)",
        en: "the ball is put on a set spot (centre, corner, line)",
    },
    fromPaddle: { cs: "podání z pálky", en: "served from the paddle" },
    fetch: {
        cs: "pálka si pro míč zajede na okraj obrazu",
        en: "the paddle goes to the edge of the screen for the ball",
    },
    through: {
        cs: "míč letí dál stejným směrem, skrz okraj obrazu",
        en: "the ball flies on in the same direction, through the edge of the screen",
    },
    noStop: { cs: "hra se nezastavuje", en: "the game doesn't stop" },
    reveal: {
        cs: "tlačítko zviditelní skrytý míč na čáře",
        en: "a button reveals the hidden ball at a line",
    },
    push: { cs: "tlačítko posune míč z autu na hřiště", en: "a button nudges the ball back in" },
    hit: { cs: "odpálením pálkou", en: "by hitting the ball with the paddle" },
    fire: { cs: "výstřel či odpal tlačítkem", en: "a shot or a launch with a button" },
    start: { cs: "start hry tlačítkem", en: "the game is started with a button" },
    manual: { cs: "ručně: míč řídí hráč", en: "by hand: the player steers the ball" },

    // The ball after a goal
    offScreen: { cs: "míč mimo obraz", en: "the ball is off the screen" },
    hidden: { cs: "zhasnutý", en: "blanked" },
    stopped: { cs: "pohyb zastaven", en: "stopped" },
    upDown: { cs: "pohyb nahoru a dolů", en: "moving up and down" },

    // Speed
    steps: { cs: "přepínatelné stupně", en: "switched steps" },
    speedAuto: { cs: "mění se sama podle průběhu hry", en: "changes by itself as the game goes" },

    // Choosing the game
    cartridge: { cs: "výměnné cartridge či moduly her", en: "game cartridges or modules" },

    // Sound
    click: { cs: "cvakání", en: "clicks" },
    tone: { cs: "tóny", en: "tones" },
    noise: { cs: "šum, rachot", en: "noise" },

    // Bouncing off the paddle
    mirror: {
        cs: "beze změny úhlu (překlopí se jen směr)",
        en: "the angle stays (only the direction flips)",
    },
    segments: { cs: "podle místa dopadu na pálce", en: "by where the ball hits the paddle" },
    motion: { cs: "podle pohybu pálky při odrazu", en: "by how the paddle moves at the bounce" },

    // A hole in the wall
    wall: { cs: "stěna", en: "a wall" },
    holeWall: { cs: "stěna s dírou místo pálky", en: "a wall with a hole instead of a paddle" },
    holeNet: { cs: "díry ve středové bariéře", en: "holes in the barrier at the centre" },

    // Bouncing at the top and the bottom
    visibleLines: { cs: "od viditelných čar", en: "off visible lines" },
    hiddenLines: {
        cs: "od neviditelných hranic (např. VSYNC)",
        en: "off invisible borders (e.g. VSYNC)",
    },
    toggle: {
        cs: "jediný signál na hranici snímku, směr se překlopí každým dotykem",
        en: "a single signal at the frame's edge, each touch flips the direction",
    },
    estimate: { cs: "jen časovým odhadem", en: "only by an estimate of the time" },

    // The net
    noEffect: { cs: "bez ovlivnění", en: "no effect" },
    noNet: { cs: "není síť", en: "there's no net" },
    netSolid: { cs: "souvislá čára", en: "a solid line" },
    netDashed: { cs: "přerušovaná čára", en: "a dashed line" },
    netPartial: { cs: "částečná „zeď“ (objekt H+V)", en: "a partial “wall” (an H+V object)" },
    objects: { cs: "další objekty (překážky, cíle)", en: "other objects (obstacles, targets)" },

    // Walls of the court
    wallsTopBottom: { cs: "nahoře a dole", en: "at the top and the bottom" },
    wallsSides: { cs: "vlevo a vpravo", en: "on the left and the right" },
    wallsSidesGoals: {
        cs: "vlevo a vpravo, s brankami",
        en: "on the left and the right, with goals",
    },
    wallsAll: { cs: "čtyři čáry kolem hřiště", en: "four lines around the court" },
    wallsAllGoals: { cs: "čtyři čáry s brankami", en: "four lines with goals" },
    overlay: { cs: "fólie na obrazovce (overlay)", en: "an overlay on the screen" },

    // Score
    maxScore: { cs: "nejvyšší počet bodů", en: "the highest score" },
    mechanical: { cs: "mechanické počítadlo", en: "a mechanical counter" },
    sevenSegment: { cs: "číslice ze sedmi segmentů", en: "seven-segment digits" },
    bitmap: { cs: "bitmapové číslice 3×5", en: "3×5 bitmap digits" },
    leds: { cs: "LED na přístroji", en: "LEDs on the unit" },
    nixie: { cs: "displej s digitrony", en: "a Nixie tube display" },
    bars: { cs: "délka či poloha čárky", en: "the length or the position of a bar" },
    clockChip: { cs: "čip pro hodiny v televizoru (5841)", en: "a TV clock chip (5841)" },
    hideInPlay: {
        cs: "zhasne při podání (svítí jen při zastavené hře)",
        en: "blanked at the serve (shown only while the game is stopped)",
    },
    hideAtNet: {
        cs: "zhasne, až míč proletí sítí",
        en: "blanked once the ball has crossed the net",
    },
    outside: { cs: "mimo hrací plochu", en: "outside of the court" },
    contrast: { cs: "černé číslice na šedém hřišti", en: "black digits on a grey court" },

    // The end of the game
    endPaddles: {
        cs: "pálky zmizí či přestanou odrážet",
        en: "the paddles vanish or stop bouncing the ball",
    },
    endStop: { cs: "míč či hra se zastaví", en: "the ball or the game stops" },
    endRestart: { cs: "automatický restart", en: "restarts by itself" },
    endWinner: { cs: "označí vítěze", en: "marks the winner" },
    endBlank: {
        cs: "zhasne celé hřiště, zůstane skóre",
        en: "the court goes dark, the score stays",
    },
    endHit: { cs: "zasažený hráč zhasne", en: "the player who's hit goes dark" },
    explosion: { cs: "efekt výbuchu", en: "an explosion effect" },

    // The light gun
    gun: { cs: "světelná puška", en: "a light gun" },

    // Synchronization
    mainsSync: { cs: "z kmitočtu sítě (50/60 Hz)", en: "from the mains frequency (50/60 Hz)" },
    thermistor: { cs: "teplotní kompenzace termistorem", en: "compensated with a thermistor" },
    adjust: { cs: "ruční seřízení kmitočtu", en: "the frequency is adjusted by hand" },

    // Positions of the objects
    odyssey: {
        cs: "dioda, RC, tranzistor (styl Odyssey)",
        en: "diode, RC, transistor (as in Odyssey)",
    },
    slipping: { cs: "plovoucí čítače (slipping counters)", en: "slipping counters" },
    compare: {
        cs: "porovnání uložené polohy s čítači obrazu",
        en: "a stored position compared with the picture's counters",
    },

    // The modulator
    bought: { cs: "hotový výrobek", en: "a ready-made product" },
    filter: { cs: "výstupní filtr", en: "an output filter" },
    colour: { cs: "barva", en: "colour" },
    fmSound: { cs: "včetně zvuku (FM)", en: "with sound (FM)" },
    videoOut: { cs: "i přímý výstup videosignálu", en: "a direct video output as well" },

    // Power
    battery: { cs: "baterie", en: "batteries" },
    mains: { cs: "ze sítě", en: "from the mains" },
    unregulated: { cs: "bez stabilizace", en: "unregulated" },

    // Errors
    bugs: {
        cs: "chyby v zapojení či dokumentaci",
        en: "errors in the circuit or its documentation",
    },
} as const satisfies Record<string, { cs: string; en: string }>;

export type MarkId = keyof typeof MARKS;

/** A mark of a value, with the count that goes with it: three tones, four boards */
export type TvMark = [id: MarkId, count?: string];

/** What the marks leave out of a value, shown as a small sign beside them */
export const FLAGS = {
    uncertain: {
        sign: "?",
        cs: "nejisté: autor si údajem není jist",
        en: "uncertain: the author isn't sure of the value",
    },
    extension: {
        sign: "+",
        cs: "jen v rozšíření či s doplňky",
        en: "only in an extension or with add-ons",
    },
    note: {
        sign: "*",
        cs: "s výjimkou či alternativou (viz text)",
        en: "with an exception or an alternative (see the text)",
    },
    bug: {
        sign: "",
        cs: "s chybou či nefunkční",
        en: "has an error or doesn't work",
    },
} as const satisfies Record<string, { sign: string; cs: string; en: string }>;

export type TvFlag = keyof typeof FLAGS;

export const FLAG_ORDER = Object.keys(FLAGS) as TvFlag[];
