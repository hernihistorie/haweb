<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import type { TvMatrixColumn, TvMatrixRow } from "$src/data/tv-hry/matrix.server";
    import type { MarkId } from "$src/data/tv-hry/marks";
    import FlagLegend from "../FlagLegend.svelte";
    import { propertyIcon } from "../icons";
    import { legendMarks } from "../legend";
    import MarkLegend from "../MarkLegend.svelte";
    import { legendId, propertyHref } from "../paths";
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

    function pick(column: number, id: MarkId) {
        const same = highlight?.column === column && highlight.id === id;
        highlight = same ? null : { column, id };
        if (!same) onpick?.();
    }
</script>

<!-- The signs beside the marks -->
<FlagLegend />

<div class="legend">
    {#each legend as { column, marks }, c (column.property.slug)}
        <!-- Where the marks of the property's values lead to from other pages -->
        <section id={legendId(column.property.slug)}>
            <h4>
                <TvIcon icon={propertyIcon(column.property.slug)} />
                <a class="plain" href={propertyHref(column.property.slug)}>
                    <Loc text={column.short} />
                </a>
            </h4>
            <MarkLegend
                {marks}
                active={highlight?.column === c ? highlight.id : null}
                onpick={(id) => pick(c, id)} />
        </section>
    {/each}
</div>

<style>
    .legend {
        columns: 19em;
        column-gap: 2em;
        font-size: 0.85em;
    }

    section {
        break-inside: avoid;
        margin-bottom: 1.4em;
        /* Below the fixed header when jumped to */
        scroll-margin-top: 90px;
    }

    h4 {
        display: flex;
        align-items: center;
        gap: 0.35em;
        margin: 0 0 0.3em;
        padding-bottom: 0.2em;
        border-bottom: 1px solid var(--color-secondary);
        font-size: 1.05em;
    }

    h4 :global(.lucide-icon) {
        margin: 0;
        color: var(--color-text-muted);
    }
</style>
