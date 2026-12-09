import { Temporal } from "@js-temporal/polyfill";

import type { Post } from "$src/types";
import HerniHistorie from "$src/data/authors/herni-historie/author";
import img01 from "./img/01.png?w=1200&format=jpg&imagetools";

const post: Post = {
    published: true,
    id: 139,
    slug: "rozhovor-s-ctvrtym-fanouskem-hry-bulanci-janem-pokornym",
    kind: "news",
    image: img01,
    title: {
        cs: "Rozhovor s čtvrtým fanouškem hry Bulánci: Janem Pokorným",
        en: "Fourth interview with a Bulánci fan: Jan Pokorný",
    },
    date: new Temporal.PlainDateTime(2026, 12, 22, 8, 45),
    author: HerniHistorie,
    description_html: {
        cs: "Čtvrtý respondent z Bulánčích fanoušků, s kterým jsme měli příležitost udělat rozhovor, je Jan Pokorný. Jan (neboli JP3035) se začal Bulánkům více věnovat oproti jiným tvůrcům relativně pozdě. Podobně jako ostatní respondenti i on dělal mapy a šířil je na svém webu.",
        en: "The fourth <i>Bulánci</i> fan we had the opportunity to interview is Jan Pokorný. Compared to other creators, Jan (also known as JP3035) got into <i>Bulánci</i> relatively late. Like the other interviewees, he made maps and shared them on his website.",
    },
    bufferPostId: "6af9e08857cb29ac81b0e2c2",
    hashtags: ["bulanci", "herniarchiv", "modding", "retro", "games"],
};

export default post;
