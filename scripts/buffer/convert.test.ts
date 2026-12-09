/**
 * Tests of scripts/buffer/convert.ts: `npm run test:buffer`.
 *
 * The test texts are real Buffer posts (news posts 134, 137 and 140).
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
    convertBody,
    descriptionFromBody,
    generatePageSvelte,
    generatePostTs,
    splitTitle,
    type InterviewLookup,
} from "./convert.ts";

const INTERVIEW_POST =
    "💤Rozhovor s prvním fanouškem hr Bulánci: Martin Madejewský💤\n\nPrvní respondent z řad Bulánčích pamětníků, který nám dal rozhovor byl Martin Madejewský. Martin (neboli Made) se narodil roku 1994 a k Bulánkům se dostal kolem roku 2006. Hra ho tehdy nadchla natolik, že se stal jedním s nejproduktivnějších autorů map do této české klasiky. Kromě map do hry vytvořil i dva osobní blogy dedikované této hře.\n\n🎙️Rozhovor naleznete zde: herniarchiv.cz/interviews/martin-madejewsky/\n\nTento projekt vznikal s požehnáním autorů @Bulánci\n\n📦🕹️ Podpořte nás na herohero.co/hernihistorie 🕹️📦\n#bulanci #herniarchiv #modding #retro #games";

const MAPS_POST =
    "🗺️ Archiv fanouškovských map do hry Bulánci 🛏️\n\nDominantou našeho archivního projektu věnovaného fanouškovským aktivitám kolem hry Bulánci je bezpochyby kolekce hráčských map. Ty začaly vznikat v roce 2006, kdy autoři vydali oficiální editor map a dali tak hráčům možnost hru samostatně rozšiřovat. Internetové fanouškovské aktivity se v následujících letech začaly točit především kolem tvorby a distribuce těchto map.\n\nCelkem se nám jich podařilo získat 750. Po internetu se šířily v letech 2006 až 2021.\n\n🌐 Přehled map: https://herniarchiv.cz/projects/bulanci/maps/\n\n📸 Foto: Tomáš “Čápa” Čapek\n📦🕹️ Podpořte nás na herohero.co/hernihistorie 🕹️📦\n#bulanci #retro #herniarchiv #retrogames #combatpillows";

const CHRISTMAS_POST =
    "🎄Za spolek Herní historie a projekty Československý herní archiv a RetroHerna vám přejeme krásné Vánoce! A...\n\n...jako malý dáreček pod stromeček jsme v rámci projektu o fanouškovských aktivitách kolem hry Bulánci připravily krátké vtipné video o tom, proč je důležité archivovat kromě oficiálních herních materiálů i ty materiály fanouškovské.\nVideo naleznete zde: https://youtu.be/Gh2UUKb7pIQ\nProjekt Bulánci: https://herniarchiv.cz/projects/bulanci/ \n\n🖼️ Obrázek: Oficiální propagce hry Bulánci z roku 2001";

const lookupInterview: InterviewLookup = (slug) =>
    slug === "martin-madejewsky"
        ? { cs: "Rozhovor s Martinem Madejewským", en: "Interview with Martin Madejewský" }
        : undefined;

function convert(text: string) {
    return convertBody(splitTitle(text).body, lookupInterview);
}

describe("splitTitle", () => {
    it("uses a short first line as the title and removes emoji", () => {
        const { title, hasTitleLine, body } = splitTitle(MAPS_POST);
        assert.equal(title, "Archiv fanouškovských map do hry Bulánci");
        assert.equal(hasTitleLine, true);
        assert.ok(body.startsWith("Dominantou"));
    });

    it("keeps a first line with more sentences in the body", () => {
        const { title, hasTitleLine, body } = splitTitle(CHRISTMAS_POST);
        assert.equal(
            title,
            "Za spolek Herní historie a projekty Československý herní archiv a RetroHerna vám přejeme krásné Vánoce!",
        );
        assert.equal(hasTitleLine, false);
        assert.ok(body.startsWith("🎄Za spolek"));
    });
});

describe("convertBody", () => {
    it("removes the support line, hashtags and @ marks", () => {
        const body = convert(INTERVIEW_POST);
        const text = JSON.stringify(body);
        assert.doesNotMatch(text, /herohero|Podpořte|#bulanci|@/);
        assert.deepEqual(body.blocks.at(-1), {
            kind: "paragraph",
            text: "Tento projekt vznikal s požehnáním autorů Bulánci",
        });
    });

    it("keeps the hashtags without #", () => {
        assert.deepEqual(convert(INTERVIEW_POST).hashtags, [
            "bulanci",
            "herniarchiv",
            "modding",
            "retro",
            "games",
        ]);
        assert.deepEqual(convert(CHRISTMAS_POST).hashtags, []);
        assert.deepEqual(
            convertBody("Text #a #b\n#b #c", () => undefined),
            {
                blocks: [{ kind: "paragraph", text: "Text" }],
                hashtags: ["a", "b", "c"],
                youtubeIds: [],
            },
        );
    });

    it("makes an interview link into an arrow with the interview title", () => {
        const arrow = convert(INTERVIEW_POST).blocks.find((b) => b.kind === "arrow");
        assert.deepEqual(arrow, {
            kind: "arrow",
            href: "/interviews/martin-madejewsky/",
            internal: true,
            text: {
                cs: "Přečíst rozhovor s Martinem Madejewským",
                en: "Read the interview with Martin Madejewský",
            },
        });
    });

    it("makes a labeled site link into an arrow with the label", () => {
        const arrow = convert(MAPS_POST).blocks.find((b) => b.kind === "arrow");
        assert.deepEqual(arrow, {
            kind: "arrow",
            href: "/projects/bulanci/maps/",
            internal: true,
            text: { cs: "Přehled map" },
        });
    });

    it("finds the photo credit", () => {
        assert.equal(convert(MAPS_POST).photoCredit, "Tomáš “Čápa” Čapek");
    });

    it("joins a teaser, finds the video and the image caption", () => {
        const body = convert(CHRISTMAS_POST);
        assert.deepEqual(body.youtubeIds, ["Gh2UUKb7pIQ"]);
        assert.equal(body.imageCaption, "Oficiální propagce hry Bulánci z roku 2001");
        assert.equal(body.blocks.length, 2);
        assert.equal(body.blocks[0].kind, "paragraph");
        assert.match(
            body.blocks[0].kind === "paragraph" ? body.blocks[0].text : "",
            /^Za spolek .* krásné Vánoce! A jako malý dáreček .* fanouškovské\.$/,
        );
        assert.deepEqual(body.blocks[1], {
            kind: "arrow",
            href: "/projects/bulanci/",
            internal: true,
            text: { cs: "Projekt Bulánci" },
        });
    });

    it("changes a URL in the text into a link", () => {
        const body = convertBody(
            "Více na https://example.com/a. A na herniarchiv.cz/about/.",
            () => undefined,
        );
        const page = generatePageSvelte(body, []);
        assert.match(page, /<a href="https:\/\/example\.com\/a">example\.com\/a<\/a>\./);
        assert.match(page, /<a href=\{localizeHref\("\/about\/"\)\}>herniarchiv\.cz\/about<\/a>\./);
        assert.match(page, /import \{ localizeHref \}/);
    });
});

describe("descriptionFromBody", () => {
    it("uses whole sentences up to 300 characters", () => {
        const description = descriptionFromBody(convert(MAPS_POST));
        assert.equal(
            description,
            "Dominantou našeho archivního projektu věnovaného fanouškovským aktivitám kolem hry Bulánci je bezpochyby kolekce hráčských map. Ty začaly vznikat v roce 2006, kdy autoři vydali oficiální editor map a dali tak hráčům možnost hru samostatně rozšiřovat.",
        );
    });
});

describe("generatePostTs", () => {
    const post = {
        id: 141,
        slug: "test",
        title: "Test",
        description: "Popis.",
        date: new Date(2026, 11, 24, 9, 0),
        bufferPostId: "abc",
    };

    it("adds the hashtags", () => {
        assert.match(
            generatePostTs({ ...post, hashtags: ["bulanci", "retro"] }),
            /bufferPostId: "abc",\n {4}hashtags: \["bulanci", "retro"\],\n\};/,
        );
    });

    it("leaves out an empty hashtag list", () => {
        assert.doesNotMatch(generatePostTs({ ...post, hashtags: [] }), /hashtags/);
    });
});

describe("generatePageSvelte", () => {
    it("puts two or more images in a grid", () => {
        const page = generatePageSvelte(convert(INTERVIEW_POST), ["01.png", "02.png"]);
        assert.match(page, /<ImageGrid>\s*<Figure image=\{img\["01\.png"\]\} \/>/);
        assert.match(page, /import ImageGrid/);
    });

    it("adds the photo credit, the caption and the video", () => {
        const maps = generatePageSvelte(convert(MAPS_POST), ["01.png"]);
        assert.match(maps, /<PhotoCredit>Tomáš “Čápa” Čapek<\/PhotoCredit>/);
        assert.doesNotMatch(maps, /ImageGrid/);

        const christmas = generatePageSvelte(convert(CHRISTMAS_POST), ["01.jpg"]);
        assert.match(christmas, /<Youtube id="Gh2UUKb7pIQ" \/>/);
        assert.match(
            christmas,
            /caption=\{\{ cs: "Oficiální propagce hry Bulánci z roku 2001" \}\}/,
        );
    });

    it("keeps the page in Czech until a person adds the English version", () => {
        const page = generatePageSvelte(convert(INTERVIEW_POST), []);
        assert.match(page, /<PageLang cs \/>/);
        const comment = page.slice(page.indexOf("<!--"), page.indexOf("-->"));
        assert.match(comment, /\{#snippet en\(\)\}/);
        assert.match(comment, /Read the interview with Martin Madejewský/);
        assert.equal(page.match(/\{#snippet en\(\)\}/g)?.length, 1);
    });

    it("escapes braces and angle brackets in the text", () => {
        const page = generatePageSvelte(
            convertBody("Hra {beta} <2>", () => undefined),
            [],
        );
        assert.match(page, /<p>Hra &#123;beta&#125; &lt;2&gt;<\/p>/);
    });
});
