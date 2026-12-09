import { Temporal } from "@js-temporal/polyfill";

import type { Post } from "$src/types";
import HerniHistorie from "$src/data/authors/herni-historie/author";
import img01 from "./img/01.png?w=1200&format=jpg&imagetools";

const post: Post = {
    published: true,
    id: 134,
    slug: "rozhovor-s-prvnim-fanouskem-hry-bulanci-martinem-madejewskym",
    kind: "news",
    image: img01,
    title: {
        cs: "Rozhovor s prvním fanouškem hry Bulánci: Martinem Madejewským",
        en: "First interview with a Bulánci fan: Martin Madejewský",
    },
    date: new Temporal.PlainDateTime(2026, 12, 9, 12, 30),
    author: HerniHistorie,
    description_html: {
        cs: "První respondent z řad Bulánčích pamětníků, který nám dal rozhovor, byl Martin Madejewský. Martin (neboli Made) se narodil roku 1994 a k Bulánkům se dostal kolem roku 2006. Hra ho tehdy nadchla natolik, že se stal jedním z nejproduktivnějších autorů map do této české klasiky.",
        en: "The first of the <i>Bulánci</i> veterans who gave us an interview was Martin Madejewský. Martin (also known as Made) was born in 1994 and discovered <i>Bulánci</i> around 2006. The game excited him so much that he became one of the most prolific map makers for this Czech classic.",
    },
    bufferPostId: "6af8e7f43b672e331d4dd7e0",
    hashtags: ["bulanci", "herniarchiv", "modding", "retro", "games"],
};

export default post;
