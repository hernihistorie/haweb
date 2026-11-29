<script lang="ts">
    import { FLAGS, type TvFlag } from "$src/data/tv-hry/marks";
    import { FLAG_BUG_ICON } from "./markLooks";
    import { flagText } from "./markText";
    import TvIcon from "./TvIcon.svelte";

    interface Props {
        flags: TvFlag[];
        /** Say what each sign means in a tooltip (see Tips.svelte), where nothing beside it does */
        titles?: boolean;
    }

    /** The small signs beside the marks of a value, for what the marks leave out of it */
    let { flags, titles = false }: Props = $props();
</script>

{#if flags.length}
    <span class="flags" aria-hidden="true">
        {#each flags as flag (flag)}
            <span
                class:bug={flag === "bug"}
                title={titles ? flagText(flag) : undefined}
                data-tip={titles ? "" : undefined}>
                {#if flag === "bug"}
                    <TvIcon icon={FLAG_BUG_ICON} size="0.95em" />
                {:else}
                    {FLAGS[flag].sign}
                {/if}
            </span>
        {/each}
    </span>
{/if}

<style>
    .flags {
        display: inline-flex;
        align-items: center;
        align-self: flex-start;
        gap: 0.1em;
        /* Raised above the marks, like a footnote's sign */
        margin: -0.35em 0 0 -0.1em;
        color: var(--color-text-muted);
        font-size: 0.85em;
        font-weight: 600;
        line-height: 1;
    }

    .bug {
        display: inline-flex;
        color: var(--color-error);
    }

    .flags :global(.lucide-icon) {
        margin: 0;
    }
</style>
