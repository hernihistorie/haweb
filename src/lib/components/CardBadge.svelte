<script lang="ts">
    import type { Snippet } from "svelte";

    /** A label in the corner of a `MediaCard` thumbnail, e.g. a video's length */
    let { children }: { children: Snippet } = $props();
</script>

<span class="badge">{@render children()}</span>

<style>
    .badge {
        position: absolute;
        right: 6px;
        bottom: 6px;
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 2px 6px;
        border-radius: 4px;
        background: rgb(0 0 0 / 0.8);
        color: white;
        font-size: 0.8em;
        font-weight: bold;
    }

    .badge :global(.lucide-icon) {
        margin: 0;
    }

    :global(.media-card.compact) .badge {
        right: 4px;
        bottom: 4px;
        font-size: 0.7em;
    }
</style>
