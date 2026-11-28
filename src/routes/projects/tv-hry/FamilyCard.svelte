<script lang="ts">
    import Box from "#lib/components/Box.svelte";
    import type { TvRef } from "$src/data/tv-hry/games.server";
    import { loc } from "$src/lib/loc";
    import { familyHref, gameCountLabel } from "./paths";

    /** A game family in a box like the clans of Bulánci (ClanCard.svelte) */
    let { family }: { family: TvRef & { gameCount: number } } = $props();
</script>

<Box class="no-margin">
    <h4><a href={familyHref(family.slug)}>{family.name}</a></h4>
    <p class="label">{loc(gameCountLabel(family.gameCount))}</p>
</Box>

<style>
    h4 {
        margin: 0 0 0.25em;
        font-size: 1.05em;
        overflow-wrap: anywhere;
    }

    .label {
        margin: 0.25em 0;
        color: var(--color-text-muted);
        font-size: 0.9em;
    }
</style>
