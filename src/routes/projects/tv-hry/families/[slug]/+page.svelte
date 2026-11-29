<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import Meta from "#lib/components/layout/Meta.svelte";
    import PageLang from "#lib/components/PageLang.svelte";
    import { loc } from "$src/lib/loc";
    import GameTable from "../../GameTable.svelte";
    import { SECTION_ICONS } from "../../icons";
    import { gameCountLabel, legendHref } from "../../paths";
    import { projectTvGames } from "../../project";
    import TvGamesMenu from "../../TvGamesMenu.svelte";
    import TvIcon from "../../TvIcon.svelte";
    import ValueTable from "../../ValueTable.svelte";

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
    <h2>{family.name}</h2>

    <section>
        <h3>
            <Loc cs="Hry" en="Games" />
            <span class="count"><Loc text={gameCountLabel(family.games.length)} /></span>
        </h3>
        <GameTable games={family.games} />
    </section>

    <section>
        <h3><Loc cs="Srovnání" en="Comparison" /></h3>
        <p class="aside">
            <Loc
                cs="Hry rodiny ve sloupcích, vlastnosti v řádcích. Sloučené buňky jsou společné pro více her či vlastností."
                en="The family's games in columns, the properties in rows. Merged cells are shared by several games or properties." />
            <Loc
                cs="Značky nad údaji jsou jejich zkratkou ze"
                en="The marks above the values are their shorthand from the" />
            <a href={legendHref()}><Loc cs="srovnání všech her" en="comparison of all games" /></a>.
        </p>
        <ValueTable games={family.games} rows={data.rows} />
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

    section {
        margin-top: 2em;
    }

    h3 {
        margin-bottom: 0.5em;
    }

    .count {
        color: var(--color-text-muted);
        font-size: 0.6em;
        font-weight: normal;
    }

    .aside {
        max-width: 800px;
        color: var(--color-text-muted);
        font-size: 0.9em;
    }
</style>
