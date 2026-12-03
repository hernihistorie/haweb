<script lang="ts">
    import type { Snippet } from "svelte";

    let { children }: { children: Snippet } = $props();
</script>

<ul>
    {@render children()}
</ul>

<style>
    ul {
        /*
         * Space on each side of a pipe: squeezes on narrower screens to delay
         * wrapping, from 27px at 650px wide down to 10px at 530px
         */
        --gap: clamp(10px, 14vw - 64px, 27px);

        margin: auto;
        margin-left: calc(-1 * var(--gap)); /* Offset the padding of first item on each line */
        padding: 0;
        list-style: none;
        display: flex;
        justify-content: start;
        flex-wrap: wrap;
        line-height: 2em;
        overflow: hidden; /* Hide pipes that overflow to new lines */
    }

    ul > :global(li) {
        padding: 0 var(--gap);
    }

    ul > :global(li::before) {
        content: "";
        border-left: 1px solid var(--color-secondary);
        padding-right: var(--gap);
        margin-left: calc(-1 * var(--gap) - 1px); /* Pull pipe back to overlap with left padding */
        line-height: 1em;
    }

    ul > :global(li:first-child::before) {
        padding-left: 0;
        border-left: none;
    }

    ul > :global(li.active),
    ul > :global(li a.active) {
        font-weight: bold;
    }

    ul > :global(li a) {
        color: inherit;
        text-transform: uppercase;
        text-decoration: none;
        white-space: nowrap;
        user-select: none;
    }

    ul > :global(li a:hover) {
        text-decoration: underline;
    }

    ul > :global(li.active a:hover) {
        text-decoration: none;
    }
</style>
