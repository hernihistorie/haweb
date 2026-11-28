<script lang="ts">
    import "./table.css";
    import Loc from "#lib/components/Loc.svelte";
    import type { TvRef, TvValue } from "$src/data/tv-hry/games.server";
    import { gameHref, propertyHref } from "./paths";
    import RichText from "./RichText.svelte";

    interface Props {
        value: TvValue | null;
        colspan?: number;
        rowspan?: number;
        /**
         * Name what else the value belongs to in the spreadsheet, where the table doesn't show
         * it by merging the cells: the other games or the other properties.
         */
        shared?: "games" | "properties";
    }

    let { value, colspan, rowspan, shared }: Props = $props();
</script>

{#snippet links(refs: TvRef[], href: (slug: string) => string)}
    {#each refs as ref, i (ref.slug)}{#if i > 0},{" "}{/if}<a href={href(ref.slug)}>{ref.name}</a
        >{/each}
{/snippet}

<td class="tv-stripe" style:--stripe={value?.color} {colspan} {rowspan}>
    {#if value}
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
    .shared {
        display: block;
        margin-top: 0.35em;
        color: var(--color-text-muted);
        font-size: 0.85em;
    }
</style>
