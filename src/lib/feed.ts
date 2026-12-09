import { Temporal } from "@js-temporal/polyfill";
import { getListedPosts } from "$src/data/posts";
import { postHref, postImage, postKindHref } from "./posts";
import type { Post, LanguageCode } from "$src/types";
import { toPlainDateTime } from "./datetime";
import { SITE_URL, absoluteUrl, htmlToText } from "./site";

function escapeXml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function getTitle(post: Post, lang: LanguageCode): string {
    if (typeof post.title === "string") {
        return post.title;
    }
    return lang === "en"
        ? (post.title.en ?? post.title.cs ?? "")
        : (post.title.cs ?? post.title.en ?? "");
}

interface FeedConfig {
    lang: LanguageCode;
    title: string;
    subtitle: string;
    feedPath: string;
}

function dateToISOString(date: Temporal.PlainDate | Temporal.PlainDateTime): string {
    if (date instanceof Temporal.PlainDateTime) {
        return `${date.toString()}Z`;
    }
    return `${date.toString()}T00:00:00Z`;
}

export function generateAtomFeed(config: FeedConfig): string {
    const { lang, title, subtitle, feedPath } = config;

    const latestPosts = getListedPosts()
        .filter((post) => post.date)
        .sort((a, b) =>
            Temporal.PlainDate.compare(toPlainDateTime(b.date!), toPlainDateTime(a.date!)),
        )
        .slice(0, 10);

    const lastUpdated = latestPosts[0]?.date
        ? dateToISOString(latestPosts[0].date)
        : new Date().toISOString();

    return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
    <title>${escapeXml(title)}</title>
    <subtitle>${escapeXml(subtitle)}</subtitle>
    <link href="${SITE_URL}${feedPath}" rel="self" type="application/atom+xml"/>
    <link href="${SITE_URL}${postKindHref("news")}" rel="alternate" type="text/html"/>
    <id>${SITE_URL}${feedPath}</id>
    <updated>${lastUpdated}</updated>
    <author>
        <name>Herní historie</name>
    </author>
${latestPosts
    .map((post) => {
        const postTitle = escapeXml(getTitle(post, lang));
        const url = `${SITE_URL}${postHref(post)}`;
        // Entry IDs must never change, so keep the URL from when posts lived under /blog
        const id = `${SITE_URL}/blog/${post.id}-${post.slug}`;
        const descriptionHtml =
            typeof post.description_html === "string"
                ? post.description_html
                : lang === "en"
                  ? (post.description_html?.en ?? post.description_html?.cs ?? "")
                  : (post.description_html?.cs ?? post.description_html?.en ?? "");
        const description = descriptionHtml ? escapeXml(htmlToText(descriptionHtml)) : "";
        const date = post.date ? dateToISOString(post.date) : new Date().toISOString();
        const image = postImage(post);
        const summaryHtml =
            (image ? `<p><img src="${escapeXml(absoluteUrl(image))}" /></p>` : "") +
            `<p>${description}</p>`;

        return `    <entry>
        <title>${postTitle}</title>
        <link href="${url}" rel="alternate" type="text/html"/>
        <id>${id}</id>
        <author>
            <name>${escapeXml(post.author.name)}</name>
        </author>
        <published>${date}</published>
        <updated>${date}</updated>
        <summary type="html">${escapeXml(summaryHtml)}</summary>
    </entry>`;
    })
    .join("\n")}
</feed>`;
}

export function createFeedResponse(feed: string): Response {
    return new Response(feed, {
        headers: {
            "Content-Type": "application/atom+xml; charset=utf-8",
            "Cache-Control": "max-age=3600",
        },
    });
}
