import { Temporal } from "@js-temporal/polyfill";

import type { Post } from "$src/types";
import HerniHistorie from "$src/data/authors/herni-historie/author";
import img01 from "./img/01.jpg?w=1200&format=jpg&imagetools";

const post: Post = {
    published: true,
    id: 138,
    slug: "prehled-fanouskovskych-webu-venovanych-hre-bulanci",
    kind: "news",
    image: img01,
    title: {
        cs: "Přehled fanouškovských webů věnovaných hře Bulánci",
        en: "Overview of fan websites dedicated to Bulánci",
    },
    date: new Temporal.PlainDateTime(2026, 12, 20, 9, 0),
    author: HerniHistorie,
    description_html: {
        cs: "Jestli je první tematickou polovinou našeho archivního projektu věnovaného hře Bulánci kolekce hráčských map, druhou (a neméně důležitou) je pak přehled fanouškovských webů věnovaných této klasice.",
        en: "If the collection of player-made maps is the first thematic half of our archival project dedicated to <i>Bulánci</i>, the second (and no less important) half is the overview of fan websites dedicated to this classic.",
    },
    bufferPostId: "6b0714b4d63cff7296b6cb8f",
    hashtags: ["bulanci", "retro", "herniarchiv", "retrogames", "combatpillows"],
};

export default post;
