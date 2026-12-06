import { Temporal } from "@js-temporal/polyfill";

import type { Post } from "$src/types";
import HerniHistorie from "$src/data/authors/herni-historie/author";
import img01 from "./img/01.png?w=1200&format=jpg&imagetools";

const post: Post = {
    published: true,
    id: 132,
    slug: "chronologie-ceskoslovenske-a-ceske-herni-produkce-bude-predstavena-na-treti-besitce",
    kind: "news",
    image: img01,
    title: {
        cs: "Chronologie československé a české herní produkce bude představena na třetí beSÍŤce",
    },
    date: new Temporal.PlainDateTime(2026, 12, 11, 8, 20),
    author: HerniHistorie,
    description_html:
        "V rámci spřáteleného projektu Pixelarchiv.cz, vzniklo za naší pomoci schéma Chronologie československé a české herní produkce. Jedná se o pracovní diagram historie místních her podle typů, žánrů a hardwarových i systémových platforem, který má být základem dalších kurátorských a archivačních strateg",
    bufferPostId: "6b138dc05c36378b39150a0c",
};

export default post;
