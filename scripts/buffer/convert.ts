/**
 * Converts the text of a Buffer post into the files of a news post.
 *
 * The functions in this module do not read or write files. Tests: `npm run test:buffer`.
 */

export interface Localized {
    cs: string;
    en?: string;
}

export type Block =
    /** Lines of text. A line break in the text becomes a <br/> on the page. */
    | { kind: "paragraph"; text: string }
    /** An <Arrow> link. An internal link has a path, for example "/interviews/jan-pokorny/". */
    | { kind: "arrow"; href: string; internal: boolean; text: Localized };

export interface ConvertedBody {
    blocks: Block[];
    /** Without "#" */
    hashtags: string[];
    youtubeIds: string[];
    photoCredit?: string;
    imageCaption?: string;
}

/** Gives the title of the interview with this slug, or undefined if the interview does not exist */
export type InterviewLookup = (slug: string) => Localized | undefined;

// ── Titles, slugs and descriptions ─────────────────────────────────────────

const MAX_TITLE_LENGTH = 120;
const MAX_SLUG_LENGTH = 60;
const MAX_DESCRIPTION_LENGTH = 300;

export function stripEmoji(text: string): string {
    return text
        .replace(/\p{Emoji_Presentation}|\p{Extended_Pictographic}|️|‍/gu, "")
        .replace(/\s{2,}/g, " ")
        .trim();
}

export function slugify(text: string): string {
    return text
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

/** Shortens a slug to at most `maxLength` characters, and cuts it at a word boundary */
export function truncateSlug(slug: string, maxLength = MAX_SLUG_LENGTH): string {
    if (slug.length <= maxLength) return slug;
    const cut = slug.slice(0, maxLength + 1);
    const lastHyphen = cut.lastIndexOf("-");
    return (lastHyphen > 0 ? cut.slice(0, lastHyphen) : slug.slice(0, maxLength)).replace(
        /-+$/,
        "",
    );
}

/**
 * Splits text into sentences. A sentence ends with punctuation followed by an uppercase
 * letter, so Czech ordinals like "19. prosince" or "90. letech" do not split.
 */
export function splitSentences(text: string): string[] {
    return text.split(/(?<=[.!?…])\s+(?=\p{Lu})/u);
}

/** Tells if the first line of a post is a title or the start of the text */
function looksLikeTitle(line: string): boolean {
    return line.length <= MAX_TITLE_LENGTH && splitSentences(line).length === 1;
}

/** Makes a title from a paragraph: its first sentence, cut at a word boundary if too long */
function titleFromParagraph(paragraph: string): string {
    let title = splitSentences(paragraph)[0].replace(/\.$/, "");
    if (title.length > MAX_TITLE_LENGTH) {
        const cut = title.slice(0, MAX_TITLE_LENGTH);
        const lastSpace = cut.lastIndexOf(" ");
        title = (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:–-]+$/, "") + "…";
    }
    return title;
}

/**
 * Finds the title of a post. Usually the first line is the title and the rest is the body.
 * If the first line looks like a paragraph, the title is its first sentence and the body
 * keeps the full text.
 */
export function splitTitle(text: string): { title: string; hasTitleLine: boolean; body: string } {
    const trimmed = text.trim();
    const firstLine = stripEmoji(trimmed.split("\n")[0] ?? "");
    if (looksLikeTitle(firstLine)) {
        return {
            title: firstLine,
            hasTitleLine: true,
            body: trimmed.replace(/^[^\n]*\n?/, "").trim(),
        };
    }
    return { title: titleFromParagraph(firstLine), hasTitleLine: false, body: trimmed };
}

/** Makes a description from the whole sentences at the start of the first paragraph */
export function descriptionFromBody(body: ConvertedBody): string {
    const first = body.blocks.find((b) => b.kind === "paragraph");
    if (!first) return "";
    const [firstSentence, ...sentences] = splitSentences(first.text.replace(/\n/g, " "));
    let description = firstSentence;
    for (const sentence of sentences) {
        if (description.length + 1 + sentence.length > MAX_DESCRIPTION_LENGTH) break;
        description += " " + sentence;
    }
    return escapeHtml(description);
}

// ── Body conversion ────────────────────────────────────────────────────────

const SUPPORT_LINE = /podpořte nás|herohero\.co/i;
const HASHTAG = /#([\p{L}\p{N}_]+)/gu;
const HASHTAGS_AT_END = /(?:^|\s+)(?:#[\p{L}\p{N}_]+\s*)+$/u;
const MENTION = /(^|[\s(])@(?=\p{L})/gu;
const PHOTO_CREDIT = /^foto:\s*(.+)$/i;
const IMAGE_CAPTION = /^obrázek:\s*(.+)$/i;
const YOUTUBE = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|live\/))([\w-]{11})/;
const BARE_URL = /^(?:https?:\/\/)?(?:[\w-]+\.)+[a-z]{2,}(?:\/\S*)?$/i;
/** A line with a label and a URL, for example "Přehled map: https://herniarchiv.cz/…" */
const LINK_LINE = /^(.+?):\s+(\S+)$/;
const SITE_URL = /^(?:https?:\/\/)?(?:www\.)?herniarchiv\.cz(\/\S*)?$/i;
const INTERVIEW_PATH = /^\/interviews\/([\w-]+)\/?$/;
const TRAILING_PUNCTUATION = /[.,;:!?)]+$/;
const ELLIPSIS_AT_END = /\s*(?:\.\.\.|…)$/;
const ELLIPSIS_AT_START = /^(?:\.\.\.|…)\s*/;

function lowerFirst(text: string): string {
    return text.charAt(0).toLowerCase() + text.slice(1);
}

/**
 * Joins a teaser that continues in the next paragraph:
 * "Přejeme krásné Vánoce! A..." + "...jako dáreček" → "Přejeme krásné Vánoce! A jako dáreček"
 */
function joinTeasers(paragraphs: string[]): string[] {
    const result: string[] = [];
    for (const paragraph of paragraphs) {
        const previous = result.at(-1);
        if (
            previous !== undefined &&
            ELLIPSIS_AT_END.test(stripEmoji(previous)) &&
            ELLIPSIS_AT_START.test(stripEmoji(paragraph))
        ) {
            result[result.length - 1] =
                previous.replace(ELLIPSIS_AT_END, "") +
                " " +
                stripEmoji(paragraph).replace(ELLIPSIS_AT_START, "");
        } else {
            result.push(paragraph);
        }
    }
    return result;
}

/**
 * Removes emoji, hashtags and @ marks from a line, and adds the hashtags to `hashtags`.
 * Gives "" for a line to remove.
 */
function cleanLine(line: string, hashtags: string[]): string {
    const hashtagRun = HASHTAGS_AT_END.exec(line)?.[0] ?? "";
    for (const match of hashtagRun.matchAll(HASHTAG)) {
        if (!hashtags.includes(match[1])) hashtags.push(match[1]);
    }
    const text = line.slice(0, line.length - hashtagRun.length);
    if (SUPPORT_LINE.test(text)) return "";
    return stripEmoji(text.replace(MENTION, "$1"));
}

function arrowFromLine(line: string, lookupInterview: InterviewLookup): Block | undefined {
    const match = LINK_LINE.exec(line);
    if (!match || !BARE_URL.test(match[2])) return undefined;
    const [, label, rawUrl] = match;
    const url = rawUrl.replace(TRAILING_PUNCTUATION, "");

    const site = SITE_URL.exec(url);
    if (!site) {
        const href = /^https?:\/\//.test(url) ? url : `https://${url}`;
        return { kind: "arrow", href, internal: false, text: { cs: label } };
    }

    const path = site[1] ?? "/";
    const interviewSlug = INTERVIEW_PATH.exec(path)?.[1];
    const interview = interviewSlug ? lookupInterview(interviewSlug) : undefined;
    if (interview) {
        return {
            kind: "arrow",
            href: path,
            internal: true,
            text: {
                cs: `Přečíst ${lowerFirst(interview.cs)}`,
                en: interview.en && `Read the ${lowerFirst(interview.en)}`,
            },
        };
    }
    return { kind: "arrow", href: path, internal: true, text: { cs: label } };
}

/**
 * Converts the body of a Buffer post. It removes the support line, hashtags, @ marks and
 * emoji. It changes the lines with links, videos, photo credits and image captions into the
 * parts of the page that show them.
 */
export function convertBody(text: string, lookupInterview: InterviewLookup): ConvertedBody {
    const result: ConvertedBody = { blocks: [], hashtags: [], youtubeIds: [] };
    const paragraphs = text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

    for (const paragraph of joinTeasers(paragraphs)) {
        let lines: string[] = [];
        const addParagraph = () => {
            if (lines.length > 0) result.blocks.push({ kind: "paragraph", text: lines.join("\n") });
            lines = [];
        };

        for (const rawLine of paragraph.split("\n")) {
            const line = cleanLine(rawLine, result.hashtags);
            if (!line) continue;

            const credit = PHOTO_CREDIT.exec(line);
            if (credit) {
                result.photoCredit = credit[1];
                continue;
            }
            const caption = IMAGE_CAPTION.exec(line);
            if (caption) {
                result.imageCaption = caption[1];
                continue;
            }

            const youtubeId = YOUTUBE.exec(line)?.[1];
            if (youtubeId) {
                result.youtubeIds.push(youtubeId);
                // The video embed replaces a line that only gives its link
                const linkOnly = LINK_LINE.exec(line)?.[2] ?? line;
                if (BARE_URL.test(linkOnly)) continue;
            }

            const arrow = arrowFromLine(line, lookupInterview);
            if (arrow) {
                addParagraph();
                result.blocks.push(arrow);
                continue;
            }

            lines.push(line);
        }
        addParagraph();
    }
    return result;
}

// ── Svelte and TypeScript output ───────────────────────────────────────────

function escapeHtml(text: string): string {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Escapes text for Svelte markup, where { and } start an expression */
function escapeSvelte(text: string): string {
    return escapeHtml(text)
        .replace(/\{/g, "&#123;")
        .replace(/\}/g, "&#125;")
        .replace(/"/g, "&quot;");
}

const INLINE_URL = /https?:\/\/\S+|(?<![\w.])(?:www\.)?herniarchiv\.cz\/\S*/g;

/** Changes the URLs in a line of text into links */
function renderLine(line: string): string {
    let html = "";
    let last = 0;
    for (const match of line.matchAll(INLINE_URL)) {
        const url = match[0].replace(TRAILING_PUNCTUATION, "");
        html += escapeSvelte(line.slice(last, match.index));
        const display = escapeSvelte(url.replace(/^https?:\/\//, "").replace(/\/$/, ""));
        const site = SITE_URL.exec(url);
        html += site
            ? `<a href={localizeHref(${JSON.stringify(site[1] ?? "/")})}>${display}</a>`
            : `<a href="${escapeSvelte(url)}">${display}</a>`;
        last = match.index + url.length;
    }
    return html + escapeSvelte(line.slice(last));
}

function renderBlocks(blocks: Block[], lang: "cs" | "en", indent: string): string[] {
    return blocks.map((block) => {
        if (block.kind === "paragraph") {
            return `${indent}<p>${block.text.split("\n").map(renderLine).join("<br/>")}</p>`;
        }
        const href = block.internal
            ? `{localizeHref(${JSON.stringify(block.href)})}`
            : `"${escapeSvelte(block.href)}"`;
        const text = escapeSvelte((lang === "en" && block.text.en) || block.text.cs);
        return `${indent}<Arrow href=${href}>${text}</Arrow>`;
    });
}

export function generatePageSvelte(body: ConvertedBody, imageFilenames: string[]): string {
    const indent = "            ";
    const cs = renderBlocks(body.blocks, "cs", indent);
    // The English part starts as a copy of the Czech part, with English arrow texts where
    // known. It is in a comment, so the page shows the Czech text until a person translates it.
    const en = renderBlocks(body.blocks, "en", indent).map((line) =>
        line.replace(/-->/g, "--&gt;"),
    );
    const content = [...cs, ...en].join("\n");

    const figures = imageFilenames.map((filename, i) => {
        const caption =
            i === 0 && body.imageCaption
                ? ` caption={{ cs: ${JSON.stringify(body.imageCaption)} }}`
                : "";
        return `<Figure image={img[${JSON.stringify(filename)}]}${caption} />`;
    });
    const media = [
        ...body.youtubeIds.map((id) => `    <Youtube id="${id}" />`),
        ...(figures.length > 1
            ? ["    <ImageGrid>", ...figures.map((f) => `        ${f}`), "    </ImageGrid>"]
            : figures.map((f) => `    ${f}`)),
        ...(body.photoCredit
            ? [`    <PhotoCredit>${escapeSvelte(body.photoCredit)}</PhotoCredit>`]
            : []),
    ];

    const component = (name: string) =>
        `    import ${name} from "$src/lib/components/${name}.svelte";`;
    const imports = [
        component("PageLang"),
        component("Loc"),
        ...(content.includes("<Arrow") ? [component("Arrow")] : []),
        ...(figures.length > 0 ? [component("Figure")] : []),
        ...(figures.length > 1 ? [component("ImageGrid")] : []),
        ...(body.photoCredit ? [component("PhotoCredit")] : []),
        ...(body.youtubeIds.length > 0 ? ['    import Youtube from "svelte-youtube-embed";'] : []),
        ...(content.includes("localizeHref(")
            ? ['    import { localizeHref } from "#lib/paraglide/runtime.js";']
            : []),
        ...(figures.length > 0
            ? [
                  '    import { articleImages } from "$src/lib/articleImages";',
                  "",
                  "    const img = articleImages(",
                  "        import.meta.glob('./img/*', { eager: true, query: '?w=1600;800&enhanced', import: 'default' }),",
                  "        import.meta.glob('./img/*', { eager: true, import: 'default' }),",
                  "        import.meta.glob('./img/*', { eager: true, query: '?as=meta:width;height', import: 'default' }),",
                  "    );",
              ]
            : []),
    ];

    return `<script lang="ts">
${imports.join("\n")}
</script>

<PageLang cs />

<section>
    <Loc>
        {#snippet cs()}
${cs.join("\n")}
        {/snippet}
        <!--
        {#snippet en()}
${en.join("\n")}
        {/snippet}
        -->
    </Loc>
${media.length > 0 ? "\n" + media.join("\n") + "\n" : ""}</section>
`;
}

export interface PostMetadata {
    id: number;
    slug: string;
    title: string;
    description: string;
    date: Date;
    bufferPostId: string;
    hashtags: string[];
    mainImage?: string;
}

export function generatePostTs(post: PostMetadata): string {
    const d = post.date;
    const imageImport = post.mainImage
        ? `\nimport img01 from "./img/${post.mainImage}?w=1200&format=jpg&imagetools";`
        : "";
    const imageLine = post.mainImage ? `\n    image: img01,` : "";
    const hashtagsLine =
        post.hashtags.length > 0
            ? `\n    hashtags: [${post.hashtags.map((h) => JSON.stringify(h)).join(", ")}],`
            : "";

    return `import { Temporal } from "@js-temporal/polyfill";

import type { Post } from "$src/types";
import HerniHistorie from "$src/data/authors/herni-historie/author";${imageImport}

const post: Post = {
    published: true,
    id: ${post.id},
    slug: "${post.slug}",
    kind: "news",${imageLine}
    title: {
        cs: ${JSON.stringify(post.title)},
        // en: "",
    },
    date: new Temporal.PlainDateTime(${d.getFullYear()}, ${d.getMonth() + 1}, ${d.getDate()}, ${d.getHours()}, ${d.getMinutes()}),
    author: HerniHistorie,
    description_html: {
        cs: ${JSON.stringify(post.description)},
        // en: "",
    },
    bufferPostId: "${post.bufferPostId}",${hashtagsLine}
};

export default post;
`;
}
