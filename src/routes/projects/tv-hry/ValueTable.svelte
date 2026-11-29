<script lang="ts">
    import "./table.css";
    import Loc from "#lib/components/Loc.svelte";
    import type { TvValueRow } from "$src/data/tv-hry/games.server";
    import { byGroup, PROPERTY_GROUPS } from "$src/data/tv-hry/groups";
    import type { TvAbridged } from "$src/data/tv-hry/matrix.server";
    import { abridgedLines } from "./abridged";
    import { propertyHref } from "./paths";
    import PropertyLabel from "./PropertyLabel.svelte";
    import ValueCell from "./ValueCell.svelte";

    interface Props {
        /** The values of a single game, with the marks each of them is abridged into */
        rows: (TvValueRow & { marks?: (TvAbridged | null)[] })[];
    }

    /** What the spreadsheet says about a game: its value for each property, as written */
    let { rows }: Props = $props();

    /** The properties under the heading of their category, as in the comparison of all games */
    let groups = $derived(byGroup(rows, ({ property }) => property.group));
</script>

<div class="tv-table-wrapper">
    <table class="tv-table">
        {#each groups as { group, items, start } (group)}
            <tbody>
                <tr class="category">
                    <th colspan="2" scope="rowgroup">
                        <span class="tv-category"><Loc text={PROPERTY_GROUPS[group]} /></span>
                    </th>
                </tr>
                {#each items as { property, cells }, p (property.slug)}
                    <!-- The place of the property among all of them -->
                    {@const r = start + p}
                    {@const cell = cells[0]}
                    <tr>
                        <th scope="row">
                            <a class="plain" href={propertyHref(property.slug)}>
                                <PropertyLabel {property} />
                            </a>
                        </th>
                        <!-- A value merged across several properties in the spreadsheet spans their rows -->
                        {#if cell}
                            <ValueCell
                                value={cell.value}
                                rowspan={cell.properties}
                                shared="games"
                                abridged={abridgedLines(
                                    // A cell merged across properties has the marks of each
                                    rows.slice(r, r + cell.properties).map((row) => ({
                                        property: row.property,
                                        abridged: row.marks?.[0],
                                    })),
                                )} />
                        {/if}
                    </tr>
                {/each}
            </tbody>
        {/each}
    </table>
</div>

<style>
    tbody th {
        width: 14em;
        min-width: 10em;
        overflow-wrap: anywhere;
    }

    /* The heading of a category, across the whole table */
    tbody .category th {
        width: auto;
        padding-top: 1.6em;
        border-bottom: 2px solid var(--color-secondary);
    }

    tbody:first-of-type .category th {
        padding-top: 0.45em;
    }

    /* On a phone, the names need all the room they can get to stay in whole words */
    @media (max-width: 600px) {
        tbody tr:not(.category) th {
            width: 45%;
            min-width: 0;
            padding-left: 0.2em;
            padding-right: 0.4em;
            hyphens: auto;
        }
    }
</style>
