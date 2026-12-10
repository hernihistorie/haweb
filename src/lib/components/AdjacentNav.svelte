<script lang="ts" module>
    import type { LocalizedString } from "$src/types";

    /** A link to the previous or next page */
    export type AdjacentLink = {
        /** Already localized, e.g. with `localizeHref` */
        href: string;
        title: LocalizedString;
    };
</script>

<script lang="ts">
    import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";
    import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
    import { loc } from "$src/lib/loc";
    import Loc from "./Loc.svelte";

    /**
     * Links to the previous and next page of a series, e.g. older and newer articles.
     * - `cards`: two boxes, each with a label ("Starší článek") above the title.
     * - `compact`: one line of links, without labels.
     */
    let {
        previous,
        next,
        previousLabel,
        nextLabel,
        variant = "cards",
        label,
    }: {
        previous?: AdjacentLink;
        next?: AdjacentLink;
        /** Shown above the title in the `cards` variant */
        previousLabel?: LocalizedString;
        /** Shown above the title in the `cards` variant */
        nextLabel?: LocalizedString;
        variant?: "cards" | "compact";
        /** The accessible name of the navigation, e.g. "Neighbouring games" */
        label?: LocalizedString;
    } = $props();
</script>

{#if previous || next}
    <nav
        class="adjacent {variant}"
        aria-label={label === undefined ? undefined : loc(label)}
        data-pagefind-ignore>
        {#if previous}
            <a href={previous.href} class="previous">
                {#if variant === "cards"}
                    <span class="label">
                        <ArrowLeftIcon size={18} />
                        {#if previousLabel}
                            <Loc text={previousLabel} />
                        {/if}
                    </span>
                    <span class="title"><Loc text={previous.title} /></span>
                {:else}
                    <ArrowLeftIcon size="1em" />
                    <Loc text={previous.title} />
                {/if}
            </a>
        {/if}
        {#if next}
            <a href={next.href} class="next">
                {#if variant === "cards"}
                    <span class="label">
                        {#if nextLabel}
                            <Loc text={nextLabel} />
                        {/if}
                        <ArrowRightIcon size={18} />
                    </span>
                    <span class="title"><Loc text={next.title} /></span>
                {:else}
                    <Loc text={next.title} />
                    <ArrowRightIcon size="1em" />
                {/if}
            </a>
        {/if}
    </nav>
{/if}

<style>
    /* cards */

    .cards {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
        margin: 2em 0;
    }

    .cards a {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 12px 16px;
        border: 2px solid var(--color-secondary-transparent);
        border-radius: 12px;
        color: var(--color-text);
        text-decoration: none;
    }

    .cards a:hover {
        border-color: var(--color-secondary);
    }

    .cards a:hover .title {
        text-decoration: underline;
        text-decoration-color: var(--color-secondary);
    }

    .cards .next {
        grid-column: 2;
        text-align: right;
    }

    .cards .next .label {
        justify-content: end;
    }

    .label {
        display: flex;
        align-items: center;
        gap: 4px;
        color: var(--color-primary);
        font-size: 0.85em;
    }

    .label :global(.lucide-icon) {
        margin-bottom: 0;
    }

    .title {
        font-weight: bold;
        line-height: 1.3;
    }

    @media only screen and (max-width: 600px) {
        .cards {
            grid-template-columns: minmax(0, 1fr);
        }

        .cards .next {
            grid-column: 1;
            order: -1;
        }
    }

    /* compact */

    .compact {
        display: flex;
        justify-content: space-between;
        gap: 1em 2em;
    }

    /* An icon beside the title, without the space between them being underlined */
    .compact a {
        display: inline-flex;
        align-items: center;
        gap: 0.3em;
    }

    .compact :global(.lucide-icon) {
        flex: none;
        margin: 0;
    }

    .compact .next {
        margin-left: auto;
        text-align: right;
    }
</style>
