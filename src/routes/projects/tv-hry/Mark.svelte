<script lang="ts">
    import type { TvMark } from "$src/data/tv-hry/marks";
    import Lettering from "./Lettering.svelte";
    import { MARK_LOOKS } from "./markLooks";
    import TvIcon from "./TvIcon.svelte";

    interface Props {
        mark: TvMark;
        /** Leave out the count, where the mark stands for any number of the thing */
        sample?: boolean;
    }

    /**
     * A mark of the comparison of all games: an icon, a few letters or a number. What it means
     * is said by the text around it, or by the label of what it's in.
     */
    let { mark, sample = false }: Props = $props();

    let look = $derived(MARK_LOOKS[mark[0]]);
    let count = $derived(sample ? undefined : mark[1]);
</script>

<span class="tv-mark" aria-hidden="true">
    {#if "icon" in look}
        <TvIcon icon={look.icon} size="1.2em" />
    {:else if "letters" in look}
        <Lettering text={look.letters} size="1.2em" />
    {:else if "sign" in look}
        <span class="sign">{look.sign}</span>
    {:else if sample}
        <span class="number">n</span>
    {/if}
    {#if count}
        <span class="number" class:small={!("count" in look)}>{count}</span>
    {/if}
</span>

<style>
    .tv-mark {
        display: inline-flex;
        align-items: center;
        gap: 0.05em;
        line-height: 1;
        white-space: nowrap;
    }

    /* Overrides the global alignment of icons, which is for icons within a line of text */
    .tv-mark :global(.lucide-icon) {
        flex: none;
        margin: 0;
    }

    .sign {
        min-width: 1em;
        color: var(--color-text-muted);
        text-align: center;
        opacity: 0.6;
    }

    .number {
        font-weight: 600;
        font-variant-numeric: tabular-nums;
    }

    .number.small {
        font-size: 0.85em;
    }
</style>
