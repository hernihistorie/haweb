<script lang="ts">
    import "./table.css";
    import Loc from "#lib/components/Loc.svelte";
    import type { TvGameSummary, TvValueRow } from "$src/data/tv-hry/games.server";
    import type { TvAbridged } from "$src/data/tv-hry/matrix.server";
    import { abridgedLines } from "./abridged";
    import GameName from "./GameName.svelte";
    import { propertyHref } from "./paths";
    import PropertyLabel from "./PropertyLabel.svelte";
    import ValueCell from "./ValueCell.svelte";

    interface Props {
        /** The games compared, a column each. A single game gets no heading. */
        games: TvGameSummary[];
        /** With the marks each value is abridged into, where they're to be shown */
        rows: (TvValueRow & { marks?: (TvAbridged | null)[] })[];
    }

    let { games, rows }: Props = $props();

    let single = $derived(games.length === 1);
</script>

<div class="tv-table-wrapper">
    <table class="tv-table" class:comparison={!single}>
        {#if !single}
            <thead>
                <tr>
                    <th scope="col"><Loc cs="Vlastnost" en="Property" /></th>
                    {#each games as game (game.slug)}
                        <th scope="col"><GameName {game} /></th>
                    {/each}
                </tr>
            </thead>
        {/if}
        <tbody>
            {#each rows as { property, cells }, r (property.slug)}
                <tr>
                    <th scope="row">
                        <a class="plain" href={propertyHref(property.slug)}>
                            <PropertyLabel {property} />
                        </a>
                    </th>
                    {#each cells as cell, i (i)}
                        {#if cell}
                            <ValueCell
                                value={cell.value}
                                colspan={cell.games}
                                rowspan={cell.properties}
                                shared={single ? "games" : undefined}
                                abridged={abridgedLines(
                                    // A cell merged across properties has the marks of each
                                    rows.slice(r, r + cell.properties).map((row) => ({
                                        property: row.property,
                                        abridged: row.marks?.[i],
                                    })),
                                )} />
                        {/if}
                    {/each}
                </tr>
            {/each}
        </tbody>
    </table>
</div>

<style>
    tbody th {
        width: 14em;
        min-width: 10em;
        overflow-wrap: anywhere;
    }

    /* On a phone, the names need all the room they can get to stay in whole words */
    @media (max-width: 600px) {
        tbody th {
            width: 45%;
            min-width: 0;
            padding-left: 0.2em;
            padding-right: 0.4em;
            hyphens: auto;
        }
    }

    /* A column wide enough to read for each game, scrolled sideways past the properties */
    .comparison {
        width: max-content;
    }

    .comparison :global(td),
    .comparison thead th {
        width: 17em;
        min-width: 17em;
        max-width: 17em;
    }

    .comparison th:first-child {
        position: sticky;
        left: 0;
        z-index: 1;
        width: 11em;
        min-width: 11em;
        max-width: 11em;
        background: var(--color-bg);
    }
</style>
