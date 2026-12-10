<script lang="ts">
    import type { Snippet } from "svelte";

    /**
     * A web or e-mail address in a transcription, as plain text. Markdown makes links of them
     * automatically, but they are a record of what was printed, and most of them no longer work.
     * We could consider adding subtle links in the future, or linking to WBM.
     */
    const { children }: { children?: Snippet } = $props();
</script>

{@render children?.()}
