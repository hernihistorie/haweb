import { Temporal } from "@js-temporal/polyfill";

import type { Post } from "$src/types";
import HerniHistorie from "$src/data/authors/herni-historie/author";
import img01 from "./img/01.jpg?w=1200&format=jpg&imagetools";

const post: Post = {
    published: true,
    id: 140,
    slug: "krasne-vanoce-a-vanocni-video-o-bulancich",
    kind: "news",
    image: img01,
    title: {
        cs: "Krásné Vánoce a vánoční video o Buláncích",
        en: "Merry Christmas and a Christmas video about Bulánci",
    },
    date: new Temporal.PlainDateTime(2026, 12, 24, 9, 0),
    author: HerniHistorie,
    description_html: {
        cs: "Za spolek Herní historie a projekty Československý herní archiv a RetroHerna vám přejeme krásné Vánoce! A jako malý dáreček pod stromeček jsme v rámci projektu o fanouškovských aktivitách kolem hry Bulánci připravili krátké vtipné video o tom, proč je důležité archivovat kromě oficiálních herních materiálů i ty materiály fanouškovské.",
        en: "On behalf of the Herní historie association and the Czechoslovak Game Archive and RetroHerna projects, we wish you a merry Christmas! And as a small gift under the tree, as part of our project about fan activities around <i>Bulánci</i>, we have made a short, funny video about why it is important to preserve not only official game materials, but also the ones made by fans.",
    },
    bufferPostId: "6b0b07e6a4916dd69bda0a49",
};

export default post;
