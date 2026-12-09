import { Temporal } from "@js-temporal/polyfill";

import type { Post } from "$src/types";
import HerniHistorie from "$src/data/authors/herni-historie/author";
import img01 from "./img/01.png?w=1200&format=jpg&imagetools";

const post: Post = {
    published: true,
    id: 135,
    slug: "rozhovor-s-druhym-fanouskem-hry-bulanci-jirim-chovancem",
    kind: "news",
    image: img01,
    title: {
        cs: "Rozhovor s druhým fanouškem hry Bulánci: Jiřím Chovancem",
        en: "Second interview with a Bulánci fan: Jiří Chovanec",
    },
    date: new Temporal.PlainDateTime(2026, 12, 12, 8, 30),
    author: HerniHistorie,
    description_html: {
        cs: "Druhý respondent z Bulánčích fanoušků, který nám ochotně dal interview, byl Jiří Chovanec. Jiří (neboli Cronos) se narodil roku 1990. Bulánky hrál primárně se svou rodinou a kamarády. Ačkoliv nebyl Cronos příliš produktivní, co se týče tvorby map – zveřejnil jen dvě –, tak jeho osobní web byl velmi důležitým místem pro distribuci map ostatních fanoušků.",
        en: "The second <i>Bulánci</i> fan who kindly gave us an interview was Jiří Chovanec. Jiří (also known as Cronos) was born in 1990. He played <i>Bulánci</i> mostly with his family and friends. Although Cronos was not very prolific as a map maker – he published only two maps – his personal website was a very important place for sharing maps made by other fans.",
    },
    bufferPostId: "6af8f273e21589abed21d0c3",
    hashtags: ["bulanci", "herniarchiv", "modding", "retro", "games"],
};

export default post;
