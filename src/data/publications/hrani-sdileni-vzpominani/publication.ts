import { Temporal } from "@js-temporal/polyfill";

import type { Publication } from "$src/types";
import { czech } from "$src/data/languages";
import RudolfJanSuchy from "$src/data/authors/rudolf-jan-suchy/author";
// Rendered from the PDF with `pdftoppm -f 1 -l 1 -scale-to-x 800 -scale-to-y -1 -jpeg -singlefile`
import cover from "./cover.jpg?w=400;200&enhanced&placeholder";

const publication: Publication = {
    slug: "hrani-sdileni-vzpominani",
    kind: "bachelors-thesis",
    title: {
        cs: "Hraní, sdílení, vzpomínání: Fanouškovské a komunitní aktivity kolem digitální hry Bulánci",
        en: "Playing, Sharing, Remembering: Fan and Community Activities around the Digital Game Bulánci",
    },
    shortTitle: {
        cs: "Hraní, sdílení, vzpomínání",
        en: "Playing, Sharing, Remembering",
    },
    authors: [RudolfJanSuchy],
    institution: {
        cs: "Univerzita Karlova, Filozofická fakulta",
        en: "Charles University, Faculty of Arts",
    },
    // Date of the defence
    date: Temporal.PlainDate.from("2026-09-02"),
    url: "https://dspace.cuni.cz/handle/20.500.11956/212593",
    language: czech,
    pages: 125,
    cover,
};

export default publication;
