<!-- How many items of a list are shown, e.g. "Maps 1–25 of 750", with the pagination next to it -->
<script lang="ts">
    import type { Snippet } from "svelte";

    interface Props {
        children: Snippet;
        pagination?: Snippet;
    }

    let { children, pagination }: Props = $props();
</script>

{#snippet summary()}
    <p aria-live="polite" data-pagefind-ignore>{@render children()}</p>
{/snippet}

<!-- Without pagination, the margin of the summary collapses with what follows, as elsewhere -->
{#if pagination}
    <div class="with-pagination">
        {@render summary()}
        {@render pagination()}
    </div>
{:else}
    {@render summary()}
{/if}

<style>
    .with-pagination {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 4px;
    }

    p {
        color: var(--color-text-muted);
        margin: 0 0 0.75em;
    }
</style>
