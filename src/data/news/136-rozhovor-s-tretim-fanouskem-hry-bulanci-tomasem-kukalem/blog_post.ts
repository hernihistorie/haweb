import { Temporal } from "@js-temporal/polyfill";

import type { Post } from "$src/types";
import HerniHistorie from "$src/data/authors/herni-historie/author";
import img01 from "./img/01.png?w=1200&format=jpg&imagetools";

const post: Post = {
    published: true,
    id: 136,
    slug: "rozhovor-s-tretim-fanouskem-hry-bulanci-tomasem-kukalem",
    kind: "news",
    image: img01,
    title: {
        cs: "Rozhovor s třetím fanouškem hry Bulánci: Tomášem Kukalem",
        en: "Third interview with a Bulánci fan: Tomáš Kukal",
    },
    date: new Temporal.PlainDateTime(2026, 12, 17, 8, 20),
    author: HerniHistorie,
    description_html: {
        cs: "Třetí respondent z řad Bulánčích pamětníků, s kterým jsme měli příležitost udělat rozhovor, byl Tomáš Kukal. Tomáš se narodil roku 1992 a k Bulánkům se dostal na základní škole. Hru tehdy hrál se svými spolužáky a kamarády, s kterými dali i dohromady Klan svobodných Bulánků.",
        en: "The third of the <i>Bulánci</i> veterans we had the opportunity to interview was Tomáš Kukal. Tomáš was born in 1992 and discovered <i>Bulánci</i> in primary school. He played the game with his classmates and friends, and together they formed Klan svobodných Bulánků (the Clan of Free Bulánci).",
    },
    bufferPostId: "6af9d2eb68bc851beb59a632",
    hashtags: ["bulanci", "herniarchiv", "modding", "retro", "games"],
};

export default post;
