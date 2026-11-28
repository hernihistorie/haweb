import { Temporal } from "@js-temporal/polyfill";

import type { Post } from "$src/types";
import JiriBernasek from "$src/data/authors/jiri-bernasek/author";
import img01 from "./img/01-kolaz-screenshoty.jpg?w=1200&format=jpg&imagetools";

const post: Post = {
    published: false,
    unlisted: true,
    id: 130,
    slug: "100x-jinak",
    kind: "article",
    image: img01,
    title: {
        cs: "Televizní hry 100x jinak",
        en: "TV Games 100 Different Ways",
    },
    // TODO
    date: new Temporal.PlainDateTime(2026, 12, 5, 14, 0),
    author: JiriBernasek,
    description_html: {
        cs: `
            Nejstarší videohry, kterým se u nás říkalo Televizní hry, působí na první pohled jednotvárně: tenis, hokej, tenis a zase jen tenis. Když dva dělají totéž, není to ale totéž - bližší pohled na 59 her první generace odhaluje pestrou paletu variant, od ovládání, odrazů míče a zobrazení skóre až po technické řešení ukryté uvnitř přístrojů, včetně specialit typických pro tehdejší Československo.
        `,
        en: `
            The oldest video games, known in Czechoslovakia as Television games, look monotonous at first glance: tennis, hockey, tennis and more tennis. But when two do the same thing, it is not the same - a closer look at 59 first-generation games reveals a colourful palette of variations, from controls, ball bounces and score display to the technical solutions hidden inside the machines, including specialities typical of Czechoslovakia at the time.
        `,
    },
};

export default post;
