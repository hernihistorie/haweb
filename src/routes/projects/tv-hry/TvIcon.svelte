<script lang="ts">
    import type { TvIconSource } from "./icons";

    interface Props {
        icon: TvIconSource;
        size?: number | string;
    }

    /** An icon beside a text which says the same, so it's hidden from assistive technology */
    let { icon, size = "1em" }: Props = $props();
</script>

{#if Array.isArray(icon)}
    <!-- Drawn like the icons of Lucide, and styled along with them -->
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="lucide-icon lucide"
        aria-hidden="true">
        {#each icon as [tag, attrs], i (i)}
            <svelte:element this={tag} {...attrs} />
        {/each}
    </svg>
{:else}
    {@const Icon = icon}
    <Icon {size} aria-hidden="true" />
{/if}
