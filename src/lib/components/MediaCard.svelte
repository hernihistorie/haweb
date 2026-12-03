<script lang="ts">
    import type { Snippet } from "svelte";
    import Loc from "./Loc.svelte";
    import type { LocalizedString } from "$src/types";

    /**
     * A 16:9 thumbnail with the title below, in the style of YouTube, shared by videos and
     * publications so that they line up when listed together.
     * Compact cards have the title beside the thumbnail, for sidebars.
     * Large compact cards have bigger text, for listing them in page content.
     * The thumbnail's contents can use `CardBadge` for a label in its corner.
     */
    let {
        href,
        title,
        compact = false,
        large = false,
        current = false,
        fullTitle = false,
        thumbnail,
        tag,
        meta,
    }: {
        href: string;
        title: LocalizedString;
        compact?: boolean;
        large?: boolean;
        /** Whether this is the page being viewed */
        current?: boolean;
        /** Show the whole title, instead of cutting it off after two lines */
        fullTitle?: boolean;
        thumbnail: Snippet;
        /** Shown right below the title, e.g. a capsule */
        tag?: Snippet;
        /** Smaller, muted lines below the title */
        meta?: Snippet;
    } = $props();
</script>

<a {href} class="media-card" class:compact class:large aria-current={current ? "true" : undefined}>
    <div class="thumbnail">
        {@render thumbnail()}
    </div>
    <div class="text">
        <h3 class:clamped={!fullTitle}><Loc text={title} /></h3>
        {@render tag?.()}
        {#if meta}
            <div class="meta">{@render meta()}</div>
        {/if}
    </div>
</a>

<style>
    .media-card {
        display: block;
        color: var(--color-text);
        text-decoration: none;
    }

    .thumbnail {
        position: relative;
        display: block;
        aspect-ratio: 16 / 9;
        overflow: hidden;
        border-radius: 12px;
        background: var(--color-secondary-transparent);
    }

    h3 {
        font-size: 18px;
        line-height: 1.3;
        margin: 0.6em 0 0.3em;
    }

    h3.clamped {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }

    .media-card:hover h3 {
        color: var(--color-primary);
    }

    .text > :global(.capsule) {
        margin-bottom: 0.3em;
    }

    .meta {
        color: var(--color-text-muted);
        font-size: 0.9em;
        line-height: 1.4;
    }

    .compact {
        display: grid;
        grid-template-columns: 168px minmax(0, 1fr);
        gap: 8px;
        align-items: start;
    }

    .compact .thumbnail {
        border-radius: 8px;
    }

    .compact h3 {
        font-size: 15px;
        margin: 0 0 0.2em;
    }

    .compact .meta {
        font-size: 0.8em;
    }

    /* Sized so the text is about as tall as the thumbnail */
    .compact.large {
        gap: 12px;
    }

    .compact.large h3 {
        font-size: 22px;
        margin-bottom: 0.4em;
    }

    .compact.large .meta {
        font-size: 1em;
    }

    /* Too narrow for the text beside the thumbnail, so stack them like a regular card */
    @media screen and (max-width: 600px) {
        .compact.large {
            display: block;
        }

        .compact.large .thumbnail {
            border-radius: 12px;
        }

        .compact.large h3 {
            margin-top: 0.6em;
        }
    }
</style>
