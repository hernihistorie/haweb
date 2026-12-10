<script lang="ts">
    import type { LocalizedString } from "$src/types";
    import { loc } from "#lib/loc.js";

    let { description }: { description: string | LocalizedString } = $props();
</script>

<svelte:head>
    <meta name="description" content={loc(description)} />
    <meta property="og:description" content={loc(description)} />
</svelte:head>
