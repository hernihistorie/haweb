<script lang="ts">
    import "../table.css";
    import Loc from "#lib/components/Loc.svelte";
    import { byGroup, PROPERTY_GROUPS } from "$src/data/tv-hry/groups";
    import type { TvMatrixColumn, TvMatrixRow } from "$src/data/tv-hry/matrix.server";
    import type { MarkId } from "$src/data/tv-hry/marks";
    import FlagLegend from "../FlagLegend.svelte";
    import { propertyIcon } from "../icons";
    import { legendMarks } from "../legend";
    import MarkLegend from "../MarkLegend.svelte";
    import { propertyHref } from "../paths";
    import TvIcon from "../TvIcon.svelte";
    import type { Highlight } from "./Matrix.svelte";

    interface Props {
        columns: TvMatrixColumn[];
        rows: TvMatrixRow[];
        highlight?: Highlight | null;
        /** Called when a mark is picked to highlight its games */
        onpick?: () => void;
    }

    /**
     * What the marks of the comparison mean, by the property they're used for, with the number
     * of games which have them. Picking one highlights those games in the table.
     */
    let { columns, rows, highlight = $bindable(null), onpick }: Props = $props();

    /** The marks of each column, the most common first */
    let legend = $derived(
        columns.map((column, c) => ({
            column,
            marks: legendMarks(rows.map(({ cells }) => cells[c])),
        })),
    );

    /** As in the table: the properties under the heading of their category */
    let groups = $derived(byGroup(legend, ({ column }) => column.property.group));

    function pick(column: number, id: MarkId) {
        const same = highlight?.column === column && highlight.id === id;
        highlight = same ? null : { column, id };
        if (!same) onpick?.();
    }
</script>

<!-- The signs beside the marks -->
<FlagLegend />

{#each groups as { group, items, start } (group)}
    <section class="group">
        <h4 class="tv-category"><Loc text={PROPERTY_GROUPS[group]} /></h4>
        <div class="legend">
            {#each items as { column, marks }, i (column.property.slug)}
                <!-- The place among all columns, which the highlighted one goes by -->
                {@const c = start + i}
                <section>
                    <h5>
                        <TvIcon icon={propertyIcon(column.property.slug)} />
                        <a class="plain" href={propertyHref(column.property.slug)}>
                            <Loc text={column.short} />
                        </a>
                    </h5>
                    <MarkLegend
                        {marks}
                        active={highlight?.column === c ? highlight.id : null}
                        onpick={(id) => pick(c, id)} />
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
