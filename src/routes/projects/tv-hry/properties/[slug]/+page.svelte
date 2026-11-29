<script lang="ts">
    import "../../table.css";
    import { goto } from "$app/navigation";
    import { page } from "$app/state";
    import Loc from "#lib/components/Loc.svelte";
    import Meta from "#lib/components/layout/Meta.svelte";
    import PageLang from "#lib/components/PageLang.svelte";
    import { loc } from "$src/lib/loc";
    import IconArrowLeft from "@lucide/svelte/icons/arrow-left";
    import IconArrowRight from "@lucide/svelte/icons/arrow-right";
    import IconGroup from "@lucide/svelte/icons/group";
    import IconListOrdered from "@lucide/svelte/icons/list-ordered";
    import { onMount } from "svelte";
    import { abridgedLines, solutionKey, solutionRank } from "../../abridged";
    import GameName from "../../GameName.svelte";
    import { SECTION_ICONS, propertyIcon } from "../../icons";
    import { markText } from "../../markText";
    import { gameCountLabel, legendHref, propertyHref } from "../../paths";
    import { projectTvGames } from "../../project";
    import RichText from "../../RichText.svelte";
    import TvGamesMenu from "../../TvGamesMenu.svelte";
    import TvIcon from "../../TvIcon.svelte";
    import ValueCell from "../../ValueCell.svelte";
    import ValueMarks from "../../ValueMarks.svelte";

    const { data } = $props();
    const property = $derived(data.property);

    /** Properties told in whole sentences aren't abridged, so there's nothing to group them by */
    const abridged = $derived(data.marks.some(Boolean));

    // The page is prerendered without its query, which is only known in the browser
    let mounted = $state(false);
    onMount(() => (mounted = true));
    const grouped = $derived(
        abridged && mounted && page.url.searchParams.get("order") === "solution",
    );

    function setGrouped(grouped: boolean) {
        const url = new URL(page.url.href);
        if (grouped) url.searchParams.set("order", "solution");
        else url.searchParams.delete("order");
        goto(url, { replace: true, reset: false, state: page.state });
    }

    /** The value of each game, also where its cell is merged with the one of the game before */
    const values = $derived(
        data.cells.reduce<(typeof data.cells)[number][]>(
            (values, cell, i) => [...values, cell ?? values[i - 1]],
            [],
        ),
    );

    /**
     * The games by how they solve the property: the most common solution first, and the games
     * which have none last. Within a group, the games stay in the order of the spreadsheet.
     */
    const groups = $derived.by(() => {
        const groups = new Map<
            string,
            { marks: NonNullable<(typeof data.marks)[number]>; games: number[] }
        >();
        const without: number[] = [];
        data.marks.forEach((marks, i) => {
            if (!marks) return without.push(i);
            const key = solutionKey(marks);
            if (!groups.has(key)) groups.set(key, { marks, games: [] });
            groups.get(key)!.games.push(i);
        });
        return {
            solutions: [...groups.values()].sort(
                (a, b) =>
                    solutionRank(a.marks) - solutionRank(b.marks) ||
                    b.games.length - a.games.length,
            ),
            without,
        };
    });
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
        <div class="heading">
            <h3><Loc cs="Hry" en="Games" /></h3>
            {#if abridged}
                <div
                    class="order"
                    role="group"
                    aria-label={loc({ cs: "Pořadí her", en: "Order of the games" })}>
                    <button
                        class:active={!grouped}
                        aria-pressed={!grouped}
                        onclick={() => setGrouped(false)}>
                        <IconListOrdered size="1em" />
                        <span><Loc cs="Jako v přehledu" en="As in the overview" /></span>
                    </button>
                    <button
                        class:active={grouped}
                        aria-pressed={grouped}
                        onclick={() => setGrouped(true)}>
                        <IconGroup size="1em" />
                        <span><Loc cs="Podle řešení" en="By solution" /></span>
                    </button>
                </div>
            {/if}
        </div>
        {#if abridged}
            <p class="aside marks-note">
                <Loc
                    cs="Značky nad údaji jsou jejich zkratkou ze"
                    en="The marks above the values are their shorthand from the" />
                <a href={legendHref(property.slug)}
                    ><Loc cs="srovnání všech her" en="comparison of all games" /></a
                >.
            </p>
        {/if}
        <div class="tv-table-wrapper">
            <table class="tv-table">
                <thead>
                    <tr>
                        <th scope="col"><Loc cs="Hra" en="Game" /></th>
                        <th scope="col"><RichText text={property.label} /></th>
                    </tr>
                </thead>
                {#if grouped}
                    {#each groups.solutions as { marks, games } (solutionKey(marks))}
                        <tbody>
                            <tr class="solution">
                                <th colspan="2" scope="rowgroup">
                                    <ValueMarks marks={marks.marks} sample />
                                    <span class="means"
                                        >{marks.marks
                                            .map(([id]) => markText([id]))
                                            .join(", ")}</span>
                                    <span class="count"
                                        ><Loc text={gameCountLabel(games.length)} /></span>
                                </th>
                            </tr>
                            {#each games as i (data.games[i].slug)}
                                <tr>
                                    <th scope="row"><GameName game={data.games[i]} /></th>
                                    <ValueCell
                                        value={values[i]?.value ?? null}
                                        abridged={abridgedLines([
                                            { property, abridged: data.marks[i] },
                                        ])} />
                                </tr>
                            {/each}
                        </tbody>
                    {/each}
                    {#if groups.without.length}
                        <tbody>
                            <tr class="solution">
                                <th colspan="2" scope="rowgroup">
                                    <span class="means"><Loc cs="Bez údaje" en="No value" /></span>
                                    <span class="count">
                                        <Loc text={gameCountLabel(groups.without.length)} />
                                    </span>
                                </th>
                            </tr>
                            {#each groups.without as i (data.games[i].slug)}
                                <tr>
                                    <th scope="row"><GameName game={data.games[i]} /></th>
                                    <ValueCell value={null} />
                                </tr>
                            {/each}
                        </tbody>
                    {/if}
                {:else}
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
                                        shared="properties"
                                        abridged={abridgedLines([
                                            { property, abridged: data.marks[i] },
                                        ])} />
                                {/if}
                            </tr>
                        {/each}
                    </tbody>
                {/if}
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

    .heading {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.5em 1em;
        margin-bottom: 0.5em;
    }

    .heading h3 {
        margin: 0;
    }

    /* Like the choice of view of the Bulánci maps (MapList.svelte) */
    .order {
        display: flex;
    }

    .order button {
        display: inline-flex;
        align-items: center;
        gap: 0.35em;
        margin: 0;
        padding: 0.4em 0.6em;
        font-size: 1rem;
    }

    .order button + button {
        border-left: none;
    }

    .order :global(.lucide-icon) {
        margin: 0;
    }

    /* The heading of the games which solve the property alike */
    .solution th {
        padding-top: 1.2em;
        border-bottom: 2px solid var(--color-secondary);
        font-weight: 600;
        width: auto;
    }

    .solution th > :global(*) {
        vertical-align: middle;
    }

    .means {
        margin-left: 0.4em;
    }

    .count {
        margin-left: 0.5em;
        color: var(--color-text-muted);
        font-size: 0.85em;
        font-weight: normal;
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
