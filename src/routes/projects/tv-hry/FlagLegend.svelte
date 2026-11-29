<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import { FLAG_ORDER, FLAGS, type TvFlag } from "$src/data/tv-hry/marks";
    import FlagSigns from "./FlagSigns.svelte";

    interface Props {
        /** All of them, unless only some are found in what the legend is for */
        flags?: TvFlag[];
    }

    /** What the small signs beside the marks of a value mean */
    let { flags = FLAG_ORDER }: Props = $props();
</script>

{#if flags.length}
    <ul>
        {#each flags as flag (flag)}
            <li>
                <span class="sign"><FlagSigns flags={[flag]} /></span>
                <Loc text={FLAGS[flag]} />
            </li>
        {/each}
    </ul>
{/if}

<style>
    ul {
        display: flex;
        flex-wrap: wrap;
        gap: 0.3em 1.8em;
        margin: 0 0 1.5em;
        padding: 0;
        font-size: 0.9em;
        list-style: none;
    }

    li {
        display: flex;
        align-items: baseline;
        gap: 0.45em;
    }

    .sign {
        font-size: 1.1em;
    }
</style>
