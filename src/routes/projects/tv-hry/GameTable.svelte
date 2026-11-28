<script lang="ts">
    import "./table.css";
    import Loc from "#lib/components/Loc.svelte";
    import type { TvGameSummary } from "$src/data/tv-hry/games.server";
    import GameName from "./GameName.svelte";
    import { kindIcon } from "./icons";
    import { familyHref } from "./paths";
    import RichText from "./RichText.svelte";
    import TvIcon from "./TvIcon.svelte";

    /** Games in the order of the spreadsheet, so that the versions of a game follow each other */
    let { games }: { games: TvGameSummary[] } = $props();
</script>

{#snippet text(value: string | undefined)}
    {#if value}{value}{:else}<span class="tv-no-value">–</span>{/if}
{/snippet}

<div class="tv-table-wrapper">
    <table class="tv-table">
        <thead>
            <tr>
                <th scope="col"><Loc cs="Hra" en="Game" /></th>
                <th scope="col"><Loc cs="Země" en="Country" /></th>
                <th scope="col"><Loc cs="Rok" en="Year" /></th>
                <th scope="col"><Loc cs="Typ" en="Kind" /></th>
                <th scope="col"><Loc cs="Rodina her" en="Game family" /></th>
            </tr>
        </thead>
        <tbody>
            {#each games as game, i (game.slug)}
                {#if game.group && game.group.name !== games[i - 1]?.group?.name}
                    <tr class="group">
                        <th colspan="5" scope="rowgroup"><RichText text={game.group.title} /></th>
                    </tr>
                {/if}
                <tr>
                    <td
                        class="name tv-stripe"
                        class:version={game.group}
                        style:--stripe={game.color}>
                        <GameName {game} grouped />
                    </td>
                    <td>{@render text(game.country)}</td>
                    <td class="year">{@render text(game.year)}</td>
                    <td class="kind">
                        {#if kindIcon(game.kind)}<TvIcon icon={kindIcon(game.kind)!} />{/if}
                        {@render text(game.kind)}
                    </td>
                    <td>
                        {#if game.families.length === 1 && game.familyNote}
                            <!-- A loose membership stays worded as in the spreadsheet -->
                            <a href={familyHref(game.families[0].slug)}>{game.familyNote}</a>
                        {:else}
                            {#each game.families as family, i (family.slug)}
                                {#if i > 0},{" "}{/if}<a href={familyHref(family.slug)}
                                    >{family.name}</a>
                            {:else}
                                <span class="tv-no-value">–</span>
                            {/each}
                            {#if game.familyNote}
                                <span class="note">{game.familyNote}</span>
                            {/if}
                        {/if}
                    </td>
                </tr>
            {/each}
        </tbody>
    </table>
</div>

<style>
    .group th {
        padding-top: 0.9em;
        border-bottom-style: dashed;
        font-size: 0.95em;
    }

    .name {
        min-width: 14em;
    }

    .version {
        padding-left: 1.8em;
    }

    .year {
        white-space: nowrap;
    }

    .kind :global(.lucide-icon) {
        margin: 0 0.2em 0 0;
        vertical-align: -0.15em;
        color: var(--color-text-muted);
    }

    .note {
        display: block;
        color: var(--color-text-muted);
        font-size: 0.85em;
    }
</style>
