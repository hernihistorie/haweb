<script lang="ts">
    import "../../table.css";
    import Loc from "#lib/components/Loc.svelte";
    import Meta from "#lib/components/layout/Meta.svelte";
    import PageLang from "#lib/components/PageLang.svelte";
    import { loc } from "$src/lib/loc";
    import IconArrowLeft from "@lucide/svelte/icons/arrow-left";
    import IconArrowRight from "@lucide/svelte/icons/arrow-right";
    import GameName from "../../GameName.svelte";
    import { SECTION_ICONS, propertyIcon } from "../../icons";
    import { propertyHref } from "../../paths";
    import { projectTvGames } from "../../project";
    import RichText from "../../RichText.svelte";
    import TvGamesMenu from "../../TvGamesMenu.svelte";
    import TvIcon from "../../TvIcon.svelte";
    import ValueCell from "../../ValueCell.svelte";

    const { data } = $props();
    const property = $derived(data.property);
</script>

<Meta title={`${property.name} – ${loc(projectTvGames.name)}`} />

<TvGamesMenu />

<article class="thin">
    <PageLang cs />
    <p class="kicker">
        <TvIcon icon={SECTION_ICONS.properties} />
        <Loc cs="Vlastnost" en="Property" />
    </p>
    <h2 class="name">
        <TvIcon icon={propertyIcon(property.slug)} size="0.9em" />
        <span><RichText text={property.label} /></span>
    </h2>

    {#if property.comment}
        <section>
            <h3><Loc cs="Komentář" en="Commentary" /></h3>
            <p><RichText text={property.comment} /></p>
            {#if property.commentSharedWith.length}
                <p class="aside">
                    <Loc cs="Komentář je společný i pro:" en="The commentary is shared with:" />
                    {#each property.commentSharedWith as other, i (other.slug)}
                        {#if i > 0},{" "}{/if}<a href={propertyHref(other.slug)}>{other.name}</a>
                    {/each}
                </p>
            {/if}
        </section>
    {/if}

    <section>
        <h3><Loc cs="Hry" en="Games" /></h3>
        <div class="tv-table-wrapper">
            <table class="tv-table">
                <thead>
                    <tr>
                        <th scope="col"><Loc cs="Hra" en="Game" /></th>
                        <th scope="col"><RichText text={property.label} /></th>
                    </tr>
                </thead>
                <tbody>
                    {#each data.games as game, i (game.slug)}
                        {@const cell = data.cells[i]}
                        <tr>
                            <th scope="row"><GameName {game} /></th>
                            <!-- A value merged across several games in the spreadsheet spans their rows -->
                            {#if cell}
                                <ValueCell
                                    value={cell.value}
                                    rowspan={cell.games}
                                    shared="properties" />
                            {/if}
                        </tr>
                    {/each}
                </tbody>
            </table>
        </div>
    </section>

    <nav
        class="neighbours"
        aria-label={loc({ cs: "Sousední vlastnosti", en: "Neighbouring properties" })}>
        {#if data.previous}
            <a href={propertyHref(data.previous.slug)}>
                <IconArrowLeft size="1em" />
                {data.previous.name}
            </a>
        {/if}
        {#if data.next}
            <a class="next" href={propertyHref(data.next.slug)}>
                {data.next.name}
                <IconArrowRight size="1em" />
            </a>
        {/if}
    </nav>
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

    /* The icon keeps to the first line of a name which wraps */
    .name {
        display: grid;
        grid-template-columns: 1.3em minmax(0, 1fr);
        align-items: baseline;
        margin: 0 0 0.1em;
        /* The asides of a property's name are as long as sentences */
        text-transform: none;
    }

    .name :global(.lucide-icon) {
        position: relative;
        top: 0.1em;
        margin: 0;
        color: var(--color-primary);
    }

    section {
        margin-top: 2em;
    }

    h3 {
        margin-bottom: 0.5em;
    }

    .aside {
        color: var(--color-text-muted);
        font-size: 0.9em;
    }

    tbody th {
        width: 40%;
    }

    .neighbours {
        display: flex;
        justify-content: space-between;
        gap: 1em 2em;
        margin-top: 2.5em;
        padding-top: 1em;
        border-top: 1px solid var(--color-secondary);
    }

    /* An icon beside the name, without the space between them being underlined */
    .neighbours a {
        display: inline-flex;
        align-items: center;
        gap: 0.3em;
    }

    .neighbours :global(.lucide-icon) {
        flex: none;
        margin: 0;
    }

    .next {
        margin-left: auto;
        text-align: right;
    }
</style>
