import { Temporal } from "@js-temporal/polyfill";

import type { Post } from "$src/types";
import HerniHistorie from "$src/data/authors/herni-historie/author";

const post: Post = {
    published: true,
    id: 131,
    slug: "zverejneni-archivu-fanouskovskych-aktivit-kolem-bulanku",
    kind: "news",
    title: {
        cs: "Zveřejnění archivu fanouškovských aktivit kolem Bulánků",
    },
    date: new Temporal.PlainDateTime(2026, 12, 8, 8, 0),
    author: HerniHistorie,
    description_html:
        "Po dvou letech usilovné práce vám přinášíme zatím náš zřejmě největší archivní projekt, který jsme věnovali fanouškovské tvorbě kolem digitální hry Bulánci. Tuto klasiku, která v nultých letech zamořila školní a firemní sítě, asi není třeba představovat.",
    bufferPostId: "6b08c615ddb6252380e39985",
};

export default post;
