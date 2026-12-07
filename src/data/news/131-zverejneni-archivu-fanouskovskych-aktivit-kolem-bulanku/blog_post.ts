import { Temporal } from "@js-temporal/polyfill";

import type { Post } from "$src/types";
import HerniHistorie from "$src/data/authors/herni-historie/author";
import img from "$src/routes/projects/bulanci/img/bulanci_miniature.jpg?w=1200&format=jpg&imagetools";

const post: Post = {
    published: true,
    id: 131,
    slug: "zverejneni-archivu-fanouskovskych-aktivit-kolem-bulanku",
    kind: "news",
    image: img,
    title: {
        cs: "Zveřejnění archivu fanouškovských aktivit kolem Bulánků",
        en: "We have published an archive of fan activities around Bulánci",
    },
    date: new Temporal.PlainDateTime(2026, 12, 7, 10, 0),
    author: HerniHistorie,
    description_html: {
        cs: "Po dvou letech usilovné práce vám přinášíme zatím náš zřejmě největší archivní projekt, který jsme věnovali fanouškovské tvorbě kolem digitální hry Bulánci. Tuto klasiku, která v nultých letech zamořila školní a firemní sítě, asi není třeba představovat.",
        en: "After two years of hard work, we bring you what is probably our biggest archival project yet, dedicated to fan creations around the computer game <i>Bulánci</i>. This classic, which swept through school and office computer networks in the 2000s, hardly needs an introduction.",
    },
    bufferPostId: "6b08c615ddb6252380e39985",
};

export default post;
