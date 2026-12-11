import { Temporal } from "@js-temporal/polyfill";

import type { Post } from "$src/types";
import HerniHistorie from "$src/data/authors/herni-historie/author";
import img01 from "../132-chronologie-ceskoslovenske-a-ceske-herni-produkce-bude-predstavena-na-treti-besitce/img/01.png?w=1200&format=jpg&imagetools";

const post: Post = {
    published: true,
    id: 133,
    slug: "jiz-tuto-sobotu-probehne-treti-besitka",
    kind: "news",
    image: img01,
    title: {
        cs: "Již tuto sobotu proběhne 3. beSÍŤka spřátelného projektu Pixelarchiv.cz",
    },
    date: new Temporal.PlainDateTime(2026, 12, 16, 8, 25),
    author: HerniHistorie,
    description_html:
        "Připomínáme, že již tuto sobotu proběhne 3. beSÍŤka spřátelného projektu Pixelarchiv.cz, který zde bude prezentovat schéma Chronologie československé a české herní produkce, na které jsme se podílali. Jedná se o pracovní diagram historie místních her podle typů, žánrů a hardwarových i systémových pl",
    bufferPostId: "6b138f129a1e7cd82ae2a537",
};

export default post;
