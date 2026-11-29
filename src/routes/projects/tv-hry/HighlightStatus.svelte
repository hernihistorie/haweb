<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import { MARKS, type MarkId } from "$src/data/tv-hry/marks";
    import type { LocalizedString } from "$src/types";
    import IconHighlighter from "@lucide/svelte/icons/highlighter";
    import Mark from "./Mark.svelte";

    interface Props {
        /** The mark whose games are highlighted */
        mark: MarkId;
        /** The property the mark is of, where the table has several */
        property?: LocalizedString;
        games: number;
        total: number;
        onclear: () => void;
    }

    /** Says which games of a table are highlighted (see MarkLegend.svelte), and lets go of it */
    let { mark, property, games, total, onclear }: Props = $props();
</script>

<p class="highlight" role="status">
    <span>
        <!-- Within the text, to stay beside it where the line wraps -->
        <span class="pen"><IconHighlighter size="1em" /></span>
        {#if property}<Loc text={property} />:{/if}
        <strong><Mark mark={[mark]} sample /> <Loc text={MARKS[mark]} /></strong>
        –
        <Loc cs="zvýrazněno {games} z {total} her" en="{games} of {total} games highlighted" />
    </span>
    <button type="button" class="link" onclick={onclear}>
        <Loc cs="Zrušit zvýraznění" en="Clear the highlight" />
    </button>
</p>

<style>
    .highlight {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.2em 0.6em;
        margin: 0 0 0.6em;
        font-size: 0.9em;
    }

    .pen {
        display: inline-flex;
        margin-right: 0.2em;
        vertical-align: -0.12em;
    }

    .pen :global(.lucide-icon) {
        margin: 0;
    }

    strong {
        font-weight: 600;
    }
</style>
