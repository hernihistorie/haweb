import { Temporal } from "@js-temporal/polyfill";

import type { Post } from "$src/types";
import HerniHistorie from "$src/data/authors/herni-historie/author";
import img01 from "./img/01.png?w=1200&format=jpg&imagetools";

const post: Post = {
    published: true,
    id: 137,
    slug: "archiv-fanouskovskych-map-do-hry-bulanci",
    kind: "news",
    image: img01,
    title: {
        cs: "Archiv fanouškovských map do hry Bulánci",
        en: "Archive of fan-made maps for Bulánci",
    },
    date: new Temporal.PlainDateTime(2026, 12, 14, 8, 25),
    author: HerniHistorie,
    description_html: {
        cs: "Dominantou našeho archivního projektu věnovaného fanouškovským aktivitám kolem hry Bulánci je bezpochyby kolekce hráčských map. Ty začaly vznikat v roce 2006, kdy autoři vydali oficiální editor map a dali tak hráčům možnost hru samostatně rozšiřovat.",
        en: "The centerpiece of our archival project dedicated to fan activities around <i>Bulánci</i> is without doubt the collection of player-made maps. They started to appear in 2006, when the developers released an official map editor and so gave players the means to expand the game on their own.",
    },
    bufferPostId: "6b0954f3be011b99e587dbf4",
    hashtags: ["bulanci", "retro", "herniarchiv", "retrogames", "combatpillows"],
};

export default post;
