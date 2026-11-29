<script lang="ts">
    import "./table.css";
    import Loc from "#lib/components/Loc.svelte";
    import type { TvRef, TvValue } from "$src/data/tv-hry/games.server";
    import type { AbridgedLine } from "./abridged";
    import { propertyIcon } from "./icons";
    import { gameHref, propertyHref } from "./paths";
    import RichText from "./RichText.svelte";
    import TvIcon from "./TvIcon.svelte";
    import ValueMarks from "./ValueMarks.svelte";

    interface Props {
        value: TvValue | null;
        colspan?: number;
        rowspan?: number;
        /**
         * Name what else the value belongs to in the spreadsheet, where the table doesn't show
         * it by merging the cells: the other games or the other properties.
         */
        shared?: "games" | "properties";
        /** The marks the value is abridged into in the comparison of all games (see abridged.ts) */
        abridged?: AbridgedLine[];
    }

    let { value, colspan, rowspan, shared, abridged = [] }: Props = $props();
</script>

{#snippet links(refs: TvRef[], href: (slug: string) => string)}
    {#each refs as ref, i (ref.slug)}{#if i > 0},{" "}{/if}<a href={href(ref.slug)}>{ref.name}</a
        >{/each}
{/snippet}

<td class="tv-stripe" style:--stripe={value?.color} {colspan} {rowspan}>
    {#if value}
        {#each abridged as line, i (i)}
            <span class="abridged">
                {#if line.property}
                    <span class="of" title={line.property.name}>
                        <TvIcon icon={propertyIcon(line.property.slug)} />
                    </span>
                {/if}
                <ValueMarks marks={line.marks} flags={line.flags} titles />
                {#if line.from}
                    <!-- What "(totéž)" and the like stand for -->
                    <span class="from">
                        <Loc cs="jako" en="as in" />
                        <a href={gameHref(line.from.slug)}>{line.from.name}</a>
                    </span>
                {/if}
            </span>
        {/each}
        <RichText text={value.text} />
        {#if shared === "games" && value.sharedGames.length}
            <span class="shared">
                <Loc cs="Společný údaj i pro:" en="Shared with:" />
                {@render links(value.sharedGames, gameHref)}
            </span>
        {:else if shared === "properties" && value.sharedProperties.length}
            <span class="shared">
                <Loc cs="Společný údaj i pro:" en="Shared with:" />
                {@render links(value.sharedProperties, propertyHref)}
            </span>
        {/if}
    {:else}
        <span class="tv-no-value">–</span>
    {/if}
</td>

<style>
    .abridged {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.2em 0.6em;
        margin-bottom: 0.3em;
    }

    .abridged:last-of-type {
        margin-bottom: 0.4em;
    }

    .of {
        display: inline-flex;
        color: var(--color-text-muted);
    }

    .of :global(.lucide-icon) {
        margin: 0;
    }

    .from {
        color: var(--color-text-muted);
        font-size: 0.85em;
    }

    .shared {
        display: block;
        margin-top: 0.35em;
        color: var(--color-text-muted);
        font-size: 0.85em;
    }
</style>
