<!--
    The row of controls above a list: a search (SearchInput), filters (selects), the sort
    (SortSelect) and the view (ViewToggle), wrapping on narrow screens
-->
<script lang="ts">
    import type { Snippet } from "svelte";

    let { children }: { children: Snippet } = $props();
</script>

<div class="toolbar" data-pagefind-ignore>
    {@render children()}
</div>

<style>
    .toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5em;
        margin: 1.5em 0 0.5em;
    }

    .toolbar :global(:is(input, select, button)) {
        margin: 0;
        font-size: 1rem;
        padding: 0.4em 0.6em;
    }

    /* The number of items for each option of a filter */
    .toolbar :global(.count) {
        color: var(--color-text-muted);
        font-weight: normal;
    }

    @media (max-width: 600px) {
        .toolbar :global(select) {
            flex: 1 1 auto;
        }
    }
</style>
