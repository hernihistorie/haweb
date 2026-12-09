<script lang="ts">
    import type { Snippet } from "svelte";

    let { children }: { children: Snippet } = $props();
</script>

<div class="image-grid">
    {@render children()}
</div>

<style>
    .image-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        margin: 1em 0;
    }

    .image-grid :global(figure) {
        margin: 0;
    }

    .image-grid :global(img) {
        display: block;
        width: 100%;
    }
</style>
