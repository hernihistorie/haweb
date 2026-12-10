<script lang="ts">
    import AdjacentNav from "#lib/components/AdjacentNav.svelte";
    import Loc from "#lib/components/Loc.svelte";
    import Meta from "#lib/components/layout/Meta.svelte";
    import PageLang from "#lib/components/PageLang.svelte";
    import { kindIcon } from "../../icons";
    import { familyHref, gameHref } from "../../paths";
    import { projectTvGames } from "../../project";
    import RichText from "../../RichText.svelte";
    import TvGamesMenu from "../../TvGamesMenu.svelte";
    import TvIcon from "../../TvIcon.svelte";
    import ValueTable from "../../ValueTable.svelte";

    const { data } = $props();
    const game = $derived(data.game);
</script>

<Meta title={game.name} section={projectTvGames.name} />

<TvGamesMenu />

<article class="thin">
    <PageLang cs />
    <header>
        {#if game.group}
            <p class="kicker">{game.group.name}</p>
        {/if}
        <h2>{game.versionName ?? game.name}</h2>
        {#if game.originalName}
            <p class="original">{game.originalName}</p>
        {/if}

        <dl>
            <dt><Loc cs="Úplný název" en="Full name" /></dt>
            <dd>
                <RichText text={game.title} />
                {#if game.versionTitle}
                    <br /><RichText text={game.versionTitle} />
                {/if}
            </dd>

            <dt><Loc cs="Rodina her" en="Game family" /></dt>
            <dd>
                {#each game.families as family, i (family.slug)}
                    {#if i > 0},{" "}{/if}<a href={familyHref(family.slug)}>{family.name}</a>
                {:else}
                    <span class="none"><Loc cs="neuvedena" en="none" /></span>
                {/each}
                {#if game.familyNote}
                    <!-- How loosely the game belongs to the family, in the author's words -->
                    <span class="note">{game.familyNote}</span>
                {/if}
            </dd>

            {#if game.country}
                <dt><Loc cs="Země" en="Country" /></dt>
                <dd>{game.country}</dd>
            {/if}
            {#if game.year}
                <dt><Loc cs="Rok" en="Year" /></dt>
                <dd>{game.year}</dd>
            {/if}
            {#if game.kind}
                <dt><Loc cs="Typ" en="Kind" /></dt>
                <dd class="kind">
                    {#if kindIcon(game.kind)}<TvIcon icon={kindIcon(game.kind)!} />{/if}
                    {game.kind}
                </dd>
            {/if}

            {#if data.versions.length > 1}
                <dt>
                    <Loc cs="Verze" en="Versions" />
                </dt>
                <dd>
                    {#each data.versions as version, i (version.slug)}
                        {#if i > 0},{" "}{/if}{#if version.slug === game.slug}{version.name}{:else}<a
                                href={gameHref(version.slug)}>{version.name}</a
                            >{/if}
                    {/each}
                </dd>
            {/if}
        </dl>
    </header>

    <section>
        <h3><Loc cs="Vlastnosti" en="Properties" /></h3>
        <ValueTable rows={data.rows} />
    </section>

    {#if game.notes.length}
        <section>
            <h3><Loc cs="Poznámky" en="Notes" /></h3>
            {#each game.notes as note, i (i)}
                <p><RichText text={note} /></p>
            {/each}
        </section>
    {/if}

    <div class="neighbours">
        <p class="hint">
            <Loc
                cs="Sousední hry v přehledu, na které se odvolávají údaje jako „(totéž)“:"
                en="The neighbouring games of the overview, which values such as “(totéž)” (the same) refer to:" />
        </p>
        <AdjacentNav
            previous={data.neighbours.previous && {
                href: gameHref(data.neighbours.previous.slug),
                title: data.neighbours.previous.name,
            }}
            next={data.neighbours.next && {
                href: gameHref(data.neighbours.next.slug),
                title: data.neighbours.next.name,
            }}
            variant="compact"
            label={{ cs: "Sousední hry", en: "Neighbouring games" }} />
    </div>
</article>

<style>
    .kicker {
        margin: 0.5em 0 0;
        color: var(--color-text-muted);
    }

    h2 {
        margin: 0.25em 0 0.1em;
        overflow-wrap: anywhere;
        /* Names are written as in the spreadsheet: "ping-o-tronic", "tv tennis" */
        text-transform: none;
    }

    .kicker + h2 {
        margin-top: 0;
    }

    .original {
        margin: 0;
        color: var(--color-text-muted);
        font-size: 1.1em;
    }

    dl {
        margin: 1.25em 0 0;
    }

    .kind :global(.lucide-icon) {
        margin: 0 0.15em 0 0;
        vertical-align: -0.15em;
        color: var(--color-text-muted);
    }

    .note {
        display: block;
        color: var(--color-text-muted);
        font-size: 0.9em;
    }

    .none {
        color: var(--color-text-muted);
    }

    section {
        margin-top: 2em;
    }

    h3 {
        margin-bottom: 0.5em;
    }

    .neighbours {
        margin-top: 2.5em;
        padding-top: 1em;
        border-top: 1px solid var(--color-secondary);
    }

    .hint {
        margin: 0 0 0.5em;
        color: var(--color-text-muted);
        font-size: 0.9em;
    }
</style>
