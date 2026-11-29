<script lang="ts">
    import "./table.css";
    import Loc from "#lib/components/Loc.svelte";
    import type { TvPropertySummary } from "$src/data/tv-hry/games.server";
    import { byGroup, PROPERTY_GROUPS } from "$src/data/tv-hry/groups";
    import type { TvMatrixColumn, TvMatrixRow } from "$src/data/tv-hry/matrix.server";
    import type { MarkId } from "$src/data/tv-hry/marks";
    import FlagLegend from "./FlagLegend.svelte";
    import { propertyIcon } from "./icons";
    import { legendMarks, type LegendMark } from "./legend";
    import MarkLegend from "./MarkLegend.svelte";
    import type { Highlight } from "./Matrix.svelte";
    import { propertyHref } from "./paths";
    import TvIcon from "./TvIcon.svelte";

    interface Props {
        columns: TvMatrixColumn[];
        rows: TvMatrixRow[];
        /** The properties which the table has no columns for, so they have no marks either */
        others?: TvPropertySummary[];
        highlight?: Highlight | null;
        /** Called when a mark is picked to highlight its games */
        onpick?: () => void;
    }

    /**
     * The properties of the games, and what the marks of the comparison mean for each of them,
     * with the number of games which have them. Picking a mark highlights those games in the
     * table.
     */
    let { columns, rows, others = [], highlight = $bindable(null), onpick }: Props = $props();

    /** A property, by the name it has in the table, with its marks: the most common first */
    type Entry = {
        property: TvPropertySummary;
        name: { cs: string; en: string };
        marks: LegendMark[];
        /** Where the property is among the columns of the table, if it's there */
        column?: number;
    };

    let entries = $derived<Entry[]>([
        ...columns.map(({ property, short }, column) => ({
            property,
            name: short,
            marks: legendMarks(rows.map(({ cells }) => cells[column])),
            column,
        })),
        ...others.map((property) => ({
            property,
            name: { cs: property.name, en: property.name },
            marks: [],
        })),
    ]);

    /** As in the table: the properties under the heading of their category */
    let groups = $derived(byGroup(entries, ({ property }) => property.group));

    function pick(column: number, id: MarkId) {
        const same = highlight?.column === column && highlight.id === id;
        highlight = same ? null : { column, id };
        if (!same) onpick?.();
    }
</script>

<!-- The signs beside the marks -->
<FlagLegend />

{#each groups as { group, items } (group)}
    <section class="group">
        <h4 class="tv-category"><Loc text={PROPERTY_GROUPS[group]} /></h4>
        <div class="legend">
            {#each items as { property, name, marks, column } (property.slug)}
                <section>
                    <h5>
                        <TvIcon icon={propertyIcon(property.slug)} />
                        <!-- The name in full, as written in the spreadsheet, is on its page -->
                        <a class="plain" href={propertyHref(property.slug)} title={property.name}>
                            <Loc text={name} />
                        </a>
                    </h5>
                    {#if column !== undefined}
                        <MarkLegend
                            {marks}
                            active={highlight?.column === column ? highlight.id : null}
                            onpick={(id) => pick(column, id)} />
                    {/if}
                </section>
            {/each}
        </div>
    </section>
{/each}

<style>
    .legend {
        columns: 19em;
        column-gap: 2em;
        font-size: 0.85em;
    }

    .group {
        margin-bottom: 0.6em;
    }

    h4 {
        margin: 0 0 0.9em;
        padding-bottom: 0.3em;
        border-bottom: 2px solid var(--color-secondary);
    }

    .legend section {
        break-inside: avoid;
        margin-bottom: 1.4em;
    }

    h5 {
        display: flex;
        align-items: center;
        gap: 0.35em;
        margin: 0 0 0.3em;
        padding-bottom: 0.2em;
        border-bottom: 1px solid var(--color-secondary);
        font-size: 1.05em;
    }

    h5 :global(.lucide-icon) {
        margin: 0;
        color: var(--color-text-muted);
    }
</style>
