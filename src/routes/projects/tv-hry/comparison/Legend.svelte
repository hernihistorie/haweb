<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import type { TvMatrixColumn, TvMatrixRow } from "$src/data/tv-hry/matrix.server";
    import { FLAG_ORDER, FLAGS, MARKS, type MarkId } from "$src/data/tv-hry/marks";
    import { loc } from "$src/lib/loc";
    import FlagSigns from "../FlagSigns.svelte";
    import { propertyIcon } from "../icons";
    import Mark from "../Mark.svelte";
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
        columns.map((column, c) => {
            const marks = new Map<MarkId, { games: number; counted: boolean }>();
            for (const { cells } of rows) {
                // A game counts once for a mark, however many times it's in the value
                const ids = new Map(cells[c]?.marks.map(([id, count]) => [id, !!count]));
                for (const [id, counted] of ids) {
                    const mark = marks.get(id) ?? { games: 0, counted: false };
                    marks.set(id, { games: mark.games + 1, counted: mark.counted || counted });
                }
            }
            return {
                column,
                marks: [...marks]
                    .map(([id, mark]) => ({ id, ...mark }))
                    .sort((a, b) => b.games - a.games),
            };
        }),
    );

    function pick(column: number, id: MarkId) {
        const same = highlight?.column === column && highlight.id === id;
        highlight = same ? null : { column, id };
        if (!same) onpick?.();
    }
</script>

<!-- The signs beside the marks -->
<ul class="flags">
    {#each FLAG_ORDER as flag (flag)}
        <li>
            <span class="sign"><FlagSigns flags={[flag]} /></span>
            <Loc text={FLAGS[flag]} />
        </li>
    {/each}
</ul>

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
            <ul>
                {#each marks as { id, games, counted } (id)}
                    {@const active = highlight?.column === c && highlight.id === id}
                    <li>
                        <button
                            type="button"
                            class="entry"
                            class:active
                            aria-pressed={active}
                            title={loc({
                                cs: "Zvýraznit tyto hry v tabulce",
                                en: "Highlight these games in the table",
                            })}
                            onclick={() => pick(c, id)}>
                            <span class="look"><Mark mark={[id]} sample /></span>
                            <span class="label">
                                <Loc text={MARKS[id]} />
                                {#if counted && id !== "number" && id !== "maxScore"}
                                    <span class="hint">
                                        <Loc cs="(číslo = počet)" en="(number = how many)" />
                                    </span>
                                {/if}
                            </span>
                            <span class="games">{games}×</span>
                        </button>
                    </li>
                {/each}
            </ul>
        </section>
    {/each}
</div>

<style>
    .flags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.3em 1.8em;
        margin: 0 0 1.5em;
        padding: 0;
        font-size: 0.9em;
        list-style: none;
    }

    .flags li {
        display: flex;
        align-items: baseline;
        gap: 0.45em;
    }

    .flags .sign {
        font-size: 1.1em;
    }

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

    section ul {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    /* A class of their own, to win over the looks buttons have across the website */
    .entry {
        box-sizing: border-box;
        display: grid;
        grid-template-columns: 3.2em minmax(0, 1fr) auto;
        align-items: center;
        gap: 0.5em;
        width: 100%;
        margin: 0;
        padding: 0.2em 0.3em;
        border: 0;
        border-radius: 3px;
        background: none;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
    }

    .entry:hover {
        background: var(--color-secondary-transparent);
    }

    .entry.active {
        background: var(--color-primary);
        color: var(--color-primary-contrast);
    }

    .look {
        display: inline-flex;
        justify-content: center;
        font-size: 1.1em;
    }

    .hint,
    .games {
        color: var(--color-text-muted);
        font-size: 0.9em;
    }

    .games {
        font-variant-numeric: tabular-nums;
    }

    .active .hint,
    .active .games,
    .active :global(.sign) {
        color: inherit;
        opacity: 1;
    }
</style>
