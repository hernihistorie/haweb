<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import Meta from "#lib/components/layout/Meta.svelte";
    import PageLang from "#lib/components/PageLang.svelte";
    import { loc } from "$src/lib/loc";
    import { COMPARISON } from "../paths";
    import { projectTvGames } from "../project";
    import TvGamesMenu from "../TvGamesMenu.svelte";
    import Legend from "./Legend.svelte";
    import Matrix, { type Highlight } from "./Matrix.svelte";

    const { data } = $props();

    let highlight: Highlight | null = $state(null);
    let table: HTMLElement | undefined = $state();
</script>

<Meta title={`${loc(COMPARISON)} – ${loc(projectTvGames.name)}`} />

<TvGamesMenu />

<article>
    <PageLang cs />
    <div class="intro">
        <h2><Loc text={COMPARISON} /></h2>
        <p class="title">{data.sheet.title}</p>
        <p>
            <Loc
                cs="Všechny hry přehledu v jedné tabulce: řádek pro každou hru, sloupec pro každou vlastnost. Údaje jsou zkráceny do značek, jejichž význam je v legendě pod tabulkou. Kliknutím na značku se zobrazí, co znamená a co o hře napsal autor přehledu."
                en="All games of the overview in a single table: a row for each game, a column for each property. The values are abridged into marks, which the legend below the table explains. Click a mark to see what it means and what the author of the overview wrote about the game." />
        </p>
        <p>
            <Loc
                cs="Barvy polí jsou převzaty z autorovy tabulky: v rámci jedné vlastnosti mají stejnou barvu hry, které ji řeší podobně."
                en="The colours of the cells come from the author's spreadsheet: within a property, games which solve it alike share a colour." />
        </p>
    </div>

    <section bind:this={table} class="table">
        <Matrix columns={data.matrix.columns} rows={data.matrix.rows} bind:highlight />
    </section>

    <section id="legend">
        <h3><Loc cs="Legenda" en="Legend" /></h3>
        <p class="aside">
            <Loc
                cs="Značky podle vlastností, s počtem her, u kterých se vyskytují. Kliknutím na značku se hry s ní v tabulce zvýrazní."
                en="The marks by property, with the number of games they're found in. Click a mark to highlight its games in the table." />
        </p>
        <Legend
            columns={data.matrix.columns}
            rows={data.matrix.rows}
            bind:highlight
            onpick={() => table?.scrollIntoView({ behavior: "smooth", block: "start" })} />
    </section>
</article>

<style>
    .intro {
        max-width: 800px;
    }

    h2 {
        margin-top: 0.2em;
    }

    .title {
        font-size: 1.1em;
        font-weight: 600;
    }

    section {
        margin-top: 1.5em;
        /* Below the fixed header when scrolled to */
        scroll-margin-top: 90px;
    }

    /*
     * The table is wider than the page's column, so on a wide screen it takes the room beside
     * it, centred like the rest of the page. On a narrower one, it scrolls sideways.
     */
    .table {
        --width: calc(100vw - 48px);
        width: max(100%, var(--width));
        margin-left: min(0px, (100% - var(--width)) / 2);
    }

    #legend {
        margin-top: 2.5em;
    }

    h3 {
        margin-bottom: 0.3em;
    }

    .aside {
        max-width: 800px;
        color: var(--color-text-muted);
        font-size: 0.9em;
    }
</style>
