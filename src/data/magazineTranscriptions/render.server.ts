/**
 * Makes HTML from the Markdown of a transcription, on the server. The page then shows it
 * with {@html}. (svelte-markdown makes a Svelte component for each list item and each
 * line, and their hydration comments doubled the size of the larger issue pages.)
 */
import IconCircleQuestionMark from "@lucide/svelte/icons/circle-question-mark";
import IconCrop from "@lucide/svelte/icons/crop";
import IconEyeOff from "@lucide/svelte/icons/eye-off";
import { Marked } from "marked";
import type { Component } from "svelte";
import { render } from "svelte/server";

const marked = new Marked({
    gfm: true,
    // A line break in the transcription is a line break in the magazine
    breaks: true,
    renderer: {
        // Two levels lower than in the Markdown: the top level of a transcription (`##`)
        // is then an <h4>, below the <h3> with the scan's page numbers
        heading({ tokens, depth }) {
            const level = Math.min(depth + 2, 6);
            return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
        },
        // Web and e-mail addresses are a record of what was printed, and most of them
        // no longer work, so show them as text, not as links
        link({ tokens }) {
            return this.parser.parseInline(tokens);
        },
    },
});

/** The SVG of a Lucide icon, for use in an HTML string */
function iconSvg(icon: Component): string {
    return render(icon, { props: { size: "1em", "aria-hidden": "true" } }).body.replace(
        /<!--.*?-->/g,
        "",
    );
}

/**
 * The markers of the transcription guidelines (docs/transcription-guidelines.md in the
 * submodule), and their HTML. The labels are in Czech, like the transcribed text.
 */
const MARKERS: [marker: string, html: string][] = [
    [
        "[?]",
        `<span class="ocr-uncertain" role="img" aria-label="nejisté" title="nejisté">` +
            `${iconSvg(IconCircleQuestionMark)}</span>`,
    ],
    [
        "[nečitelné]",
        `<span class="ocr-marker" data-pagefind-ignore title="nečitelné">${iconSvg(IconEyeOff)}nečitelné</span>`,
    ],
    [
        "[oříznuto]",
        `<span class="ocr-marker" data-pagefind-ignore title="oříznuto okrajem skenu">` +
            `${iconSvg(IconCrop)}oříznuto</span>`,
    ],
];

export function renderTranscription(markdown: string): string {
    // Text such as "<ENTER>" is printed in the magazine. It is not HTML.
    let html = marked.parse(markdown.replaceAll("<", "&lt;"), { async: false });
    // The HTML has no attributes with text from the transcription, so a marker can only
    // be in the text.
    for (const [marker, markerHtml] of MARKERS) {
        html = html.replaceAll(marker, markerHtml);
    }
    return html;
}
