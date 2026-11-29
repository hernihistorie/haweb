<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import Meta from "#lib/components/layout/Meta.svelte";
    import PageLang from "#lib/components/PageLang.svelte";
    import { loc } from "$src/lib/loc";
    import { SECTION_ICONS } from "../../icons";
    import Matrix from "../../Matrix.svelte";
    import { gameCountLabel } from "../../paths";
    import { projectTvGames } from "../../project";
    import TvGamesMenu from "../../TvGamesMenu.svelte";
    import TvIcon from "../../TvIcon.svelte";

    const { data } = $props();
    const family = $derived(data.family);
</script>

<Meta title={`${family.name} – ${loc(projectTvGames.name)}`} />

<TvGamesMenu />

<article>
    <PageLang cs />
    <p class="kicker">
        <TvIcon icon={SECTION_ICONS.families} />
        <Loc cs="Rodina her" en="Game family" />
    </p>
    <h2>
        {family.name}
        <span class="count"><Loc text={gameCountLabel(data.matrix.rows.length)} /></span>
    </h2>

    <!-- The same table as the comparison of all games, which the family is a part of -->
    <section>
        {#key family.slug}
            <Matrix columns={data.matrix.columns} rows={data.matrix.rows} />
        {/key}
    </section>
</article>

<style>
    .kicker {
        margin: 0.5em 0 0;
        color: var(--color-text-muted);
    }

    .kicker :global(.lucide-icon) {
        margin: 0 0.15em 0 0;
        vertical-align: -0.15em;
    }

    h2 {
        margin: 0 0 0.1em;
    }

    .count {
        color: var(--color-text-muted);
        font-size: 0.5em;
        font-weight: normal;
        text-transform: none;
    }

    section {
        margin-top: 1.5em;
    }
</style>
