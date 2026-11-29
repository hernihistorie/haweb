<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import { MARKS, type MarkId } from "$src/data/tv-hry/marks";
    import { loc } from "$src/lib/loc";
    import type { LegendMark } from "./legend";
    import Mark from "./Mark.svelte";

    interface Props {
        marks: LegendMark[];
        /** The mark whose games are highlighted */
        active?: MarkId | null;
        /** Called when a mark is picked, to highlight its games or to stop highlighting them */
        onpick: (id: MarkId) => void;
    }

    /**
     * What the marks of a property mean, with the number of games which have them (see
     * `legendMarks`). Picking one highlights those games in the table the legend belongs to.
     */
    let { marks, active = null, onpick }: Props = $props();
</script>

<ul>
    {#each marks as { id, games, counted } (id)}
        <li>
            <button
                type="button"
                class="entry"
                class:active={active === id}
                aria-pressed={active === id}
                title={loc({
                    cs: "Zvýraznit tyto hry v tabulce",
                    en: "Highlight these games in the table",
                })}
                onclick={() => onpick(id)}>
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

<style>
    ul {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    /* Where the legend is laid out in columns */
    li {
        break-inside: avoid;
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
