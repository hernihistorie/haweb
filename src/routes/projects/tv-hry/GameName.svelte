<script lang="ts">
    import type { TvGameSummary } from "$src/data/tv-hry/games.server";
    import { gameHref } from "./paths";

    interface Props {
        game: Pick<TvGameSummary, "slug" | "name" | "originalName" | "versionName" | "group">;
        /** Leave out the name of the group, where the game is listed under it */
        grouped?: boolean;
    }

    let { game, grouped = false }: Props = $props();
</script>

<span class="game-name">
    {#if game.group && !grouped}
        <span class="aside">{game.group.name}</span>
    {/if}
    <a href={gameHref(game.slug)}>{game.versionName ?? game.name}</a>
    {#if game.originalName}
        <span class="aside">{game.originalName}</span>
    {/if}
</span>

<style>
    a {
        font-weight: 600;
    }

    .aside {
        display: block;
        color: var(--color-text-muted);
        font-size: 0.85em;
        font-weight: normal;
    }
</style>
