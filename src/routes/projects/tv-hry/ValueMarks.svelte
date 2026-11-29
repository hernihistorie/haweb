<script lang="ts">
    import type { TvFlag, TvMark } from "$src/data/tv-hry/marks";
    import FlagSigns from "./FlagSigns.svelte";
    import Mark from "./Mark.svelte";
    import { markText } from "./markText";

    interface Props {
        marks: TvMark[];
        flags?: TvFlag[];
        /**
         * Say what each mark means in a tooltip (see Tips.svelte), where nothing around them
         * does: neither a label beside them, nor a tooltip of all of them at once.
         */
        titles?: boolean;
        /** Leave out the counts, where the marks stand for all values of their kind */
        sample?: boolean;
    }

    /** What a value is abridged into in the comparison of all games: its marks and flags */
    let { marks, flags = [], titles = false, sample = false }: Props = $props();
</script>

<span class="value-marks">
    {#each marks as mark, m (m)}
        <span
            class="mark"
            title={titles ? markText(sample ? [mark[0]] : mark) : undefined}
            data-tip={titles ? "" : undefined}><Mark {mark} {sample} /></span>
    {/each}
    <FlagSigns {flags} {titles} />
</span>

<style>
    .value-marks {
        display: inline-flex;
        align-items: center;
        gap: 0.3em;
    }

    .mark {
        display: inline-flex;
    }
</style>
