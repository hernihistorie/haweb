<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import Meta from "#lib/components/layout/Meta.svelte";
    import PageLang from "#lib/components/PageLang.svelte";
    import "../table.css";
    import { byGroup, PROPERTY_GROUPS } from "$src/data/tv-hry/groups";
    import { loc } from "$src/lib/loc";
    import FamilyCard from "../FamilyCard.svelte";
    import { SECTION_ICONS } from "../icons";
    import Legend from "../Legend.svelte";
    import Matrix, { type Highlight } from "../Matrix.svelte";
    import { GAMES, SECTIONS, propertyHref } from "../paths";
    import { projectTvGames } from "../project";
    import PropertyLabel from "../PropertyLabel.svelte";
    import TvGamesMenu from "../TvGamesMenu.svelte";
    import TvIcon from "../TvIcon.svelte";

    const { data } = $props();

    const games = $derived(data.matrix.rows);
    const withoutFamily = $derived(games.filter(({ game }) => !game.families.length).length);

    /** The games with a mark, picked in the legend or in the table, which stand out in it */
    let highlight: Highlight | null = $state(null);
    let table: HTMLElement | undefined = $state();
</script>

<Meta title={`${loc(GAMES)} – ${loc(projectTvGames.name)}`} />

<TvGamesMenu />

<article>
    <PageLang cs />
    <div class="intro">
        <h2><Loc text={GAMES} /></h2>
        <!-- The full name of the games' comparison and its credit, as its author wrote them -->
        <p class="title">{data.sheet.title}</p>
        <p>{data.sheet.credit}</p>
        <hr />
        <p>
            <Loc
                cs="Každá hra a každá vlastnost má svou stránku, hry jsou navíc seskupeny do rodin."
                en="Every game and every property has a page of its own, and the games are grouped into families." />
        </p>
        <p>
            <Loc
                cs="Barvy údajů značí podobná řešení: v rámci jedné vlastnosti mají stejnou barvu hry, které ji řeší podobně."
                en="The colours of the values mark similar solutions: within a property, games which solve it alike share a colour." />
        </p>
    </div>

    <section id="families">
        <h3>
            <TvIcon icon={SECTION_ICONS.families} size="0.9em" />
            <Loc text={SECTIONS.families} />
        </h3>
        <div class="families">
            {#each data.families as family (family.slug)}
                <FamilyCard {family} />
            {/each}
        </div>
        <p class="aside">
            <Loc
                cs="Hra může patřit do více rodin. Počet her bez rodiny: {withoutFamily}."
                en="A game may belong to several families. Games without a family: {withoutFamily}." />
        </p>
    </section>

    <!-- All games against all properties: the comparison which the spreadsheet is -->
    <section id="games" bind:this={table}>
        <h3>
            <TvIcon icon={SECTION_ICONS.games} size="0.9em" />
            <Loc text={SECTIONS.games} /> <span class="count">{games.length}</span>
        </h3>
        <Matrix columns={data.matrix.columns} rows={games} bind:highlight />
    </section>

    <section id="legend">
        <h3>
            <TvIcon icon={SECTION_ICONS.legend} size="0.9em" />
            <Loc cs="Legenda" en="Legend" />
        </h3>
        <p class="aside legend-note">
            <Loc
                cs="Značky podle vlastností, s počtem her, u kterých se vyskytují. Kliknutím na značku se hry s ní v tabulce zvýrazní."
                en="The marks by property, with the number of games they're found in. Click a mark to highlight its games in the table." />
        </p>
        <Legend
            columns={data.matrix.columns}
            rows={games}
            bind:highlight
            onpick={() => table?.scrollIntoView({ behavior: "smooth", block: "start" })} />
    </section>

    <section id="properties">
        <h3>
            <TvIcon icon={SECTION_ICONS.properties} size="0.9em" />
            <Loc text={SECTIONS.properties} /> <span class="count">{data.properties.length}</span>
        </h3>
        {#each byGroup(data.properties, ({ group }) => group) as { group, items } (group)}
            <h4 class="tv-category"><Loc text={PROPERTY_GROUPS[group]} /></h4>
            <ul class="properties">
                {#each items as property (property.slug)}
                    <li>
                        <a href={propertyHref(property.slug)}><PropertyLabel {property} /></a>
                    </li>
                {/each}
            </ul>
        {/each}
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
        margin-top: 2.5em;
        /* Below the fixed header when jumped to */
        scroll-margin-top: 90px;
    }

    h3 {
        margin-bottom: 0.5em;
    }

    h3 :global(.lucide-icon) {
        margin: 0;
        vertical-align: -0.1em;
        color: var(--color-text-muted);
    }

    .count {
        color: var(--color-text-muted);
        font-size: 0.6em;
        font-weight: normal;
    }

    .families {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(17em, 100%), 1fr));
        gap: 1.75em 1em;
    }

    .aside {
        color: var(--color-text-muted);
        font-size: 0.9em;
    }

    .families + .aside {
        margin-top: 1.5em;
    }

    .legend-note {
        max-width: 800px;
    }

    h4 {
        margin: 1.6em 0 0.7em;
        padding-bottom: 0.3em;
        border-bottom: 2px solid var(--color-secondary);
    }

    h3 + h4 {
        margin-top: 0;
    }

    .properties {
        columns: 22em;
        column-gap: 2.5em;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .properties li {
        break-inside: avoid;
        margin-bottom: 0.35em;
    }

    /* The icons of the list take the colour of its links */
    .properties :global(.lucide-icon) {
        color: inherit;
    }
</style>
