<script lang="ts">
    import "./table.css";
    import Loc from "#lib/components/Loc.svelte";
    import { byGroup, PROPERTY_GROUPS } from "$src/data/tv-hry/groups";
    import type { TvMatrixColumn, TvMatrixRow } from "$src/data/tv-hry/matrix.server";
    import type { MarkId } from "$src/data/tv-hry/marks";
    import { loc } from "$src/lib/loc";
    import IconHighlighter from "@lucide/svelte/icons/highlighter";
    import IconTable2 from "@lucide/svelte/icons/table-2";
    import IconX from "@lucide/svelte/icons/x";
    import { tick } from "svelte";
    import FlagSigns from "./FlagSigns.svelte";
    import HighlightStatus from "./HighlightStatus.svelte";
    import { kindIcon, propertyIcon } from "./icons";
    import Mark from "./Mark.svelte";
    import { flagText, markText, valueText } from "./markText";
    import { familyHref, gameHref, propertyHref } from "./paths";
    import PropertyLabel from "./PropertyLabel.svelte";
    import RichText from "./RichText.svelte";
    import TvIcon from "./TvIcon.svelte";
    import ValueMarks from "./ValueMarks.svelte";

    /** The games with a mark in a column, which stand out from the rest */
    export type Highlight = { column: number; id: MarkId };

    interface Props {
        columns: TvMatrixColumn[];
        rows: TvMatrixRow[];
        highlight?: Highlight | null;
    }

    /**
     * Games against properties, with the values abridged into marks: all games, or the ones of
     * a family. A click on a value opens what the marks mean and what the author wrote; without
     * scripts, it leads to the game's page, which has the same.
     */
    let { columns, rows, highlight = $bindable(null) }: Props = $props();

    /** The columns before the properties: the game, its country, year and family */
    const LEADING = 4;

    let frame: HTMLDivElement | undefined = $state();
    let heading: HTMLTableSectionElement | undefined = $state();
    let popover: HTMLDivElement | undefined = $state();
    let selected: { row: number; column: number } | null = $state(null);
    let position = $state({ top: 0, left: 0 });
    let anchor: HTMLElement | undefined;
    /** The value whose details were just closed, by the very click which would open them again */
    let closed = { key: "", at: 0 };

    /** The categories of the properties, each a heading over its columns */
    let groups = $derived(byGroup(columns, ({ property }) => property.group));
    const startsGroup = (column: number): boolean =>
        columns[column].property.group !== columns[column - 1]?.property.group;

    /**
     * A narrow screen has no room to compare the games on, so there the table is but the list
     * of them until their properties are asked for. Each game and property has a page of its
     * own, which a narrow screen is enough for.
     */
    let withProperties = $state(false);

    function toggleProperties() {
        withProperties = !withProperties;
        frame?.scrollTo({ top: 0, left: 0 });
    }

    let details = $derived.by(() => {
        if (!selected) return null;
        const { game, cells } = rows[selected.row];
        const cell = cells[selected.column];
        if (!cell) return null;
        return { game, cell, column: columns[selected.column] };
    });

    const isHighlighted = (row: TvMatrixRow): boolean =>
        !highlight || !!row.cells[highlight.column]?.marks.some(([id]) => id === highlight!.id);
    let highlightedCount = $derived(rows.filter(isHighlighted).length);

    function toggleHighlight(column: number, id: MarkId) {
        highlight = highlight?.column === column && highlight.id === id ? null : { column, id };
    }

    const isOpen = (): boolean => !!popover?.matches(":popover-open");

    function hide() {
        if (isOpen()) popover!.hidePopover();
    }

    /** Beside the value: below it, or above it where there's no room below */
    function place() {
        if (!anchor || !popover) return;
        const cell = anchor.getBoundingClientRect();
        const { offsetWidth: width, offsetHeight: height } = popover;
        const margin = 8;
        const gap = 6;
        const left = Math.max(
            margin,
            Math.min(
                cell.left + cell.width / 2 - width / 2,
                document.documentElement.clientWidth - width - margin,
            ),
        );
        const fitsBelow = cell.bottom + gap + height <= window.innerHeight - margin;
        const fitsAbove = cell.top - gap - height >= margin;
        const top = fitsBelow || !fitsAbove ? cell.bottom + gap : cell.top - gap - height;
        // The details scroll along with the page
        position = { top: top + window.scrollY, left: left + window.scrollX };
    }

    /**
     * Keeps the details by their value as the table scrolls, until the value is out of sight:
     * off the window or the table's box, or under the heading or the names of the games.
     */
    function follow() {
        if (!isOpen() || !anchor || !frame || !heading) return;
        const cell = anchor.getBoundingClientRect();
        const box = frame.getBoundingClientRect();
        const top = heading.getBoundingClientRect().bottom;
        const left = heading.rows[0].cells[0].getBoundingClientRect().right;
        const inSight =
            cell.bottom > top &&
            cell.top < Math.min(box.bottom, window.innerHeight) &&
            cell.right > left &&
            cell.left < Math.min(box.right, document.documentElement.clientWidth);
        if (inSight) place();
        else hide();
    }

    async function open(event: MouseEvent, row: number, column: number) {
        // Left to the browser: opening the game's page in a new tab
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        const key = `${row}:${column}`;
        if (closed.key === key && performance.now() - closed.at < 400) return;

        hide();
        anchor = event.currentTarget as HTMLElement;
        selected = { row, column };
        await tick();
        if (!popover) return;
        // Naming the value as the source brings the focus back to it afterwards
        (popover.showPopover as (options?: { source: HTMLElement }) => void)({ source: anchor });
        place();
    }

    function ontoggle(event: ToggleEvent) {
        if (event.newState === "closed" && selected) {
            closed = { key: `${selected.row}:${selected.column}`, at: performance.now() };
        }
    }
</script>

<svelte:window onscroll={follow} onresize={follow} />

<div class="breakout" class:list={!withProperties}>
    <!-- Shown on a narrow screen only -->
    <button
        type="button"
        class="switch"
        class:active={withProperties}
        aria-pressed={withProperties}
        onclick={toggleProperties}>
        <IconTable2 size="1em" />
        <span>
            {#if withProperties}
                <Loc cs="Skrýt vlastnosti" en="Hide the properties" />
            {:else}
                <Loc cs="Zobrazit vlastnosti" en="Show the properties" />
            {/if}
        </span>
    </button>

    {#if highlight}
        <HighlightStatus
            mark={highlight.id}
            property={columns[highlight.column].short}
            games={highlightedCount}
            total={rows.length}
            onclear={() => (highlight = null)} />
    {/if}

    <div class="frame" bind:this={frame} onscroll={follow}>
        <table class="matrix">
            <thead bind:this={heading}>
                <tr>
                    <th class="game" rowspan="2" scope="col"><Loc cs="Hra" en="Game" /></th>
                    <th class="meta" rowspan="2" scope="col"><Loc cs="Země" en="Country" /></th>
                    <th class="meta" rowspan="2" scope="col"><Loc cs="Rok" en="Year" /></th>
                    <th class="meta" rowspan="2" scope="col"><Loc cs="Rodina" en="Family" /></th>
                    {#each groups as { group, items } (group)}
                        <th class="group first" colspan={items.length} scope="colgroup">
                            <Loc text={PROPERTY_GROUPS[group]} />
                        </th>
                    {/each}
                </tr>
                <tr>
                    {#each columns as column, c (column.property.slug)}
                        <th class="property" class:first={startsGroup(c)} scope="col">
                            <a
                                class="plain"
                                href={propertyHref(column.property.slug)}
                                title={column.property.name}>
                                <span class="vertical"><Loc text={column.short} /></span>
                                <TvIcon icon={propertyIcon(column.property.slug)} size="1.2em" />
                            </a>
                        </th>
                    {/each}
                </tr>
            </thead>
            <tbody>
                {#each rows as row, r (row.game.slug)}
                    {@const game = row.game}
                    {#if game.group && game.group !== rows[r - 1]?.game.group}
                        <tr class="versions">
                            <th colspan={LEADING + columns.length} scope="rowgroup">
                                <span>{game.group}</span>
                            </th>
                        </tr>
                    {/if}
                    <tr class:dim={!isHighlighted(row)}>
                        <th class="game" scope="row" style:--stripe={game.color}>
                            <span class="name">
                                {#if kindIcon(game.kind)}
                                    <span class="kind" title={game.kind} data-tip>
                                        <TvIcon icon={kindIcon(game.kind)!} />
                                    </span>
                                {/if}
                                <!-- The names in full, which the column has no room for -->
                                <a
                                    href={gameHref(game.slug)}
                                    title={[game.name, game.originalName]
                                        .filter(Boolean)
                                        .join("\n")}>
                                    {game.versionName ?? game.name}
                                </a>
                            </span>
                        </th>
                        <!-- What may be broken where there's no room for it: "NL/DE/GB", "1975-1976?" -->
                        <td class="meta">{game.country?.replaceAll("/", "/\u200b")}</td>
                        <td class="meta">{game.year?.replace("-", "-\u200b")}</td>
                        <td class="meta family">
                            {#if game.families.length === 1 && game.familyNote}
                                <!-- A loose membership stays worded as in the spreadsheet -->
                                <a class="plain" href={familyHref(game.families[0].slug)}
                                    >{game.familyNote}</a>
                            {:else}
                                {#each game.families as family, i (family.slug)}
                                    {#if i > 0},{" "}{/if}<a
                                        class="plain"
                                        href={familyHref(family.slug)}>{family.name}</a>
                                {/each}
                                {#if game.familyNote}{" "}{game.familyNote}{/if}
                            {/if}
                        </td>
                        {#each row.cells as cell, c (c)}
                            <td
                                class="value"
                                class:first={startsGroup(c)}
                                style:--stripe={cell?.color}>
                                {#if cell}
                                    {@const text = `${loc(columns[c].short)}: ${valueText(cell.marks, cell.flags)}`}
                                    <a
                                        href={gameHref(game.slug)}
                                        title={text}
                                        data-tip
                                        aria-label={text}
                                        aria-haspopup="dialog"
                                        onclick={(event) => open(event, r, c)}>
                                        <ValueMarks marks={cell.marks} flags={cell.flags} />
                                    </a>
                                {/if}
                            </td>
                        {/each}
                    </tr>
                    {#if game.group && rows[r + 1] && !rows[r + 1].game.group}
                        <!-- Where the versions of a game end, as their heading says where they start -->
                        <tr class="gap" aria-hidden="true">
                            <td colspan={LEADING + columns.length}></td>
                        </tr>
                    {/if}
                {/each}
            </tbody>
        </table>
    </div>
</div>

<!-- One for the whole table, filled in with the value it's opened for -->
<div
    class="details"
    popover="auto"
    role="dialog"
    aria-label={loc({ cs: "Údaj hry", en: "A value of a game" })}
    bind:this={popover}
    style:top="{position.top}px"
    style:left="{position.left}px"
    {ontoggle}>
    {#if details && selected}
        {@const { game, cell, column } = details}
        {@const columnIndex = selected.column}
        <header>
            <p class="of">
                <a class="plain" href={propertyHref(column.property.slug)}>
                    <PropertyLabel property={column.property} />
                </a>
            </p>
            <button
                type="button"
                class="close"
                aria-label={loc({ cs: "Zavřít", en: "Close" })}
                onclick={hide}>
                <IconX size="1.1em" />
            </button>
        </header>
        <p class="game-name"><a href={gameHref(game.slug)}>{game.name}</a></p>

        <ul class="marks">
            {#each cell.marks as mark, m (m)}
                {@const active = highlight?.column === columnIndex && highlight.id === mark[0]}
                <li>
                    <span class="look"><Mark {mark} /></span>
                    <span>{markText(mark)}</span>
                    <button
                        type="button"
                        class="pick"
                        class:active
                        aria-pressed={active}
                        title={loc({
                            cs: "Zvýraznit hry se stejnou značkou",
                            en: "Highlight the games with the same mark",
                        })}
                        onclick={() => toggleHighlight(columnIndex, mark[0])}>
                        <IconHighlighter size="1em" />
                    </button>
                </li>
            {/each}
            {#each cell.flags as flag (flag)}
                <li class="flag">
                    <span class="look"><FlagSigns flags={[flag]} /></span>
                    <span>{flagText(flag)}</span>
                </li>
            {/each}
        </ul>

        <blockquote class="tv-stripe" style:--stripe={cell.color}>
            <RichText text={cell.text} />
        </blockquote>
        {#if cell.from}
            <p class="from">
                <Loc cs="Odkazuje na údaj hry" en="Refers to the value of" />
                <a href={gameHref(cell.from.game.slug)}>{cell.from.game.name}</a>:
            </p>
            <blockquote class="tv-stripe" style:--stripe={cell.from.color}>
                <RichText text={cell.from.text} />
            </blockquote>
        {/if}
        <p class="source">
            <Loc
                cs="Značky jsou zkratkou; platí text autora přehledu."
                en="The marks are a shorthand; the text of the overview's author is what counts." />
        </p>
    {/if}
</div>

<style>
    /*
     * The table is wider than the page's column, so on a wide screen it takes the room beside
     * it, centred like the rest of the page. On a narrower one, it scrolls sideways.
     */
    .breakout {
        --width: calc(100vw - 48px);
        width: max(100%, var(--width));
        margin-left: min(0px, (100% - var(--width)) / 2);
    }

    /*
     * Where there's no mouse, the table scrolls within its own box, so that the names of the
     * games and the properties stay in sight wherever one is in it.
     */
    .frame {
        max-height: calc(100vh - 110px);
        max-height: calc(100dvh - 110px);
        overflow: auto;
        border: 1px solid var(--color-secondary-transparent);
        overscroll-behavior-x: contain;
    }

    /*
     * With a mouse, the table is shown whole and it's the page which scrolls along it: down,
     * and on a screen narrower than the table also sideways. The heading and the names of the
     * games then stick to the window, which they wouldn't in a box that scrolls. A phone lets
     * such a page be moved about without what sticks to the window following, hence the box.
     */
    @media (hover: hover) and (pointer: fine) {
        .frame {
            width: max-content;
            max-height: none;
            margin: 0 auto;
            overflow: visible;
        }

        /* The website hides what's wider than the window, which here is most of the table */
        :global(body:has(table.matrix)) {
            overflow-x: visible;
        }
    }

    .switch {
        display: none;
    }

    .matrix {
        --line: var(--color-secondary-transparent);
        border-collapse: separate;
        border-spacing: 0;
        font-size: 0.72em;
    }

    th,
    td {
        padding: 0.25em 0.35em;
        border-bottom: 1px solid var(--line);
        text-align: center;
        vertical-align: middle;
        white-space: nowrap;
    }

    thead {
        position: sticky;
        top: 0;
        z-index: 3;
    }

    thead th {
        background: var(--color-bg);
        vertical-align: bottom;
    }

    thead tr:last-child th,
    thead th[rowspan] {
        border-bottom: 2px solid var(--color-secondary);
    }

    .group {
        padding: 0.4em 0.6em;
        color: var(--color-text-muted);
        font-size: 0.9em;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        text-align: left;
    }

    /* Where the properties of the game as played give way to the ones of its circuit */
    .first {
        border-left: 2px solid var(--color-secondary);
    }

    .property {
        padding: 0.4em 0.1em;
        font-weight: normal;
    }

    .property a {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: 0.4em;
        text-decoration: none;
    }

    .property :global(.lucide-icon) {
        margin: 0;
        color: var(--color-text-muted);
    }

    /* Read from the bottom up, like the spine of a book */
    .vertical {
        writing-mode: vertical-rl;
        transform: rotate(180deg);
        line-height: 1.1;
    }

    .game {
        position: sticky;
        left: 0;
        z-index: 2;
        max-width: 15em;
        padding: 0;
        border-right: 1px solid var(--color-secondary);
        background: var(--color-bg);
        text-align: left;
    }

    thead .game {
        z-index: 4;
        padding: 0.3em 0.6em;
    }

    .name {
        display: flex;
        align-items: center;
        gap: 0.35em;
        padding: 0.3em 0.5em;
        /* The colour of the game's kind in the spreadsheet, as in the lists of games */
        border-left: 5px solid var(--stripe, transparent);
        background: color-mix(in srgb, var(--stripe, transparent) 13%, transparent);
    }

    .name a {
        overflow: hidden;
        font-weight: 600;
        text-overflow: ellipsis;
    }

    .kind {
        display: inline-flex;
        color: var(--color-text-muted);
    }

    .kind :global(.lucide-icon) {
        margin: 0;
    }

    .meta {
        color: var(--color-text-muted);
        font-size: 0.9em;
        text-align: left;
    }

    thead .meta {
        color: inherit;
    }

    .family {
        max-width: 9em;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .versions th {
        padding: 0.7em 0.6em 0.25em;
        border-bottom-style: dashed;
        font-weight: 600;
        text-align: left;
    }

    /* The games after the versions of a game are set apart from them, being no part of them */
    .gap td {
        height: 0.7em;
        padding: 0;
    }

    /* The heading of a game's versions stays in sight when the table is scrolled sideways */
    .versions span {
        position: sticky;
        left: 0.6em;
    }

    /*
     * The background of the value's cell in the spreadsheet: within a property, games which
     * solve it alike share a colour.
     */
    .value {
        padding: 0;
        background: color-mix(in srgb, var(--stripe, transparent) 22%, transparent);
    }

    .value a {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.3em;
        min-width: 1.9em;
        min-height: 2.1em;
        padding: 0.15em 0.25em;
        color: inherit;
        text-decoration: none;
    }

    .value a:hover,
    .value a:focus-visible {
        outline: 2px solid var(--color-primary);
        outline-offset: -2px;
    }

    tbody tr:hover > .value,
    tbody tr:hover > .meta {
        background-image: linear-gradient(
            color-mix(in srgb, var(--color-secondary) 16%, transparent) 0 100%
        );
    }

    .dim > .value,
    .dim > .meta,
    .dim .name {
        opacity: 0.22;
    }

    /*
     * On a narrow screen, the table is the list of the games unless their properties are asked
     * for: the names in full, with the columns which say what kind of a game each of them is.
     * It's as long as the games and as wide as the page, so there's no box for it to scroll in.
     */
    @media (max-width: 700px) {
        .switch {
            display: inline-flex;
            align-items: center;
            gap: 0.4em;
            margin: 0 0 0.6em;
            font-size: 1rem;
        }

        .switch :global(.lucide-icon) {
            margin: 0;
        }

        .list .frame {
            width: auto;
            max-height: none;
            overflow: visible;
        }

        .list .matrix {
            width: 100%;
            font-size: 0.8em;
        }

        .list :is(.group, .property, .value) {
            display: none;
        }

        .list :is(th, td) {
            padding: 0.35em 0.3em;
            vertical-align: top;
        }

        .list .game {
            position: static;
            max-width: none;
            padding: 0;
            border-right: 0;
        }

        .list thead .game {
            padding: 0.35em 0.6em;
        }

        .list tbody :is(th, td, .name) {
            white-space: normal;
        }

        /* The colour of the game is of the whole height of its row, whatever takes the most lines */
        .list tbody .game {
            border-left: 5px solid var(--stripe, transparent);
            background: color-mix(in srgb, var(--stripe, transparent) 13%, transparent);
        }

        .list .name {
            border-left: 0;
            background: none;
        }

        .list .name {
            align-items: baseline;
            height: 100%;
        }

        .list .name a {
            overflow: visible;
        }

        .list .kind {
            display: inline-flex;
        }

        .list .family {
            max-width: none;
            overflow: visible;
        }
    }

    /* With the properties, the names of the games leave most of the screen to their values */
    @media (max-width: 600px) {
        .game {
            max-width: 9.5em;
        }

        .kind {
            display: none;
        }
    }

    .details {
        position: absolute;
        inset: auto;
        box-sizing: border-box;
        width: min(28em, calc(100vw - 16px));
        max-height: min(32em, calc(100vh - 16px));
        margin: 0;
        padding: 0.8em 1em;
        overflow: auto;
        border: 1px solid var(--color-secondary);
        border-radius: 4px;
        background: var(--color-surface);
        color: var(--color-text);
        box-shadow: 0 6px 24px rgb(0 0 0 / 0.25);
        font-size: 0.85em;
    }

    .details header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.8em;
    }

    .details p {
        margin: 0;
    }

    .of {
        color: var(--color-text-muted);
    }

    .close,
    .pick {
        display: inline-flex;
        flex: none;
        margin: 0;
        padding: 0.2em;
        border: 0;
        border-radius: 3px;
        background: none;
        color: var(--color-text-muted);
        font-size: 1em;
        cursor: pointer;
    }

    .close {
        margin: -0.2em -0.3em 0 0;
    }

    .close:hover,
    .pick:hover {
        color: var(--color-primary);
    }

    .pick.active {
        background: var(--color-primary);
        color: var(--color-primary-contrast);
    }

    .details :global(button .lucide-icon) {
        margin: 0;
    }

    .game-name {
        font-size: 1.15em;
        font-weight: 600;
    }

    .marks {
        display: grid;
        gap: 0.3em;
        margin: 0.7em 0;
        padding: 0;
        list-style: none;
    }

    .marks li {
        display: grid;
        grid-template-columns: 3.4em minmax(0, 1fr) auto;
        align-items: center;
        gap: 0.5em;
    }

    .look {
        display: inline-flex;
        justify-content: center;
        font-size: 1.1em;
    }

    .flag {
        color: var(--color-text-muted);
    }

    blockquote {
        margin: 0.5em 0 0;
        padding: 0.45em 0.7em;
        font-style: normal;
    }

    .from {
        margin-top: 0.7em !important;
        color: var(--color-text-muted);
        font-size: 0.9em;
    }

    .source {
        margin-top: 0.8em !important;
        color: var(--color-text-muted);
        font-size: 0.85em;
    }
</style>
