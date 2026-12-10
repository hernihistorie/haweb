<script lang="ts">
    import type { Snippet } from "svelte";

    /**
     * A heading in a transcription, two levels lower than in the Markdown. The top level of a
     * transcription (`##`) is then an `<h4>`, below the `<h3>` with the scan's page numbers.
     */
    const { depth, children }: { depth: number; children?: Snippet } = $props();
</script>

<svelte:element this={`h${Math.min(depth + 2, 6)}`}>{@render children?.()}</svelte:element>
