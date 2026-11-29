<script lang="ts">
    import type { Snippet } from "svelte";

    /**
     * Reserves the width of its content in both regular and bold weight, so that
     * making it bold (e.g. the active item of a menu) doesn't move anything around it.
     */
    let { children }: { children: Snippet } = $props();
</script>

<span class="bold-stable">
    <span>{@render children()}</span>
    <!-- Bold isn't always the wider one: browsers that round glyph widths can make it narrower -->
    <span class="ghost" aria-hidden="true" data-pagefind-ignore>{@render children()}</span>
    <span class="ghost bold" aria-hidden="true" data-pagefind-ignore>{@render children()}</span>
</span>

<style>
    .bold-stable {
        display: inline-grid;
        /* Decorations (underline on hover) aren't propagated into an inline grid */
        text-decoration: inherit;
    }

    /* All copies share one cell, which is as wide as the widest of them */
    .bold-stable > span {
        grid-area: 1 / 1;
    }

    .ghost {
        font-weight: normal;
        visibility: hidden;
        user-select: none;
        pointer-events: none;
    }

    .ghost.bold {
        font-weight: bold;
    }
</style>
