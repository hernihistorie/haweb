<script lang="ts">
    import type { BulanciAuthor } from "$src/data/bulanci/authors.server";
    import Loc from "#lib/components/Loc.svelte";
    import NoValue from "#lib/components/list/NoValue.svelte";
    import SortableHeader from "#lib/components/list/SortableHeader.svelte";
    import type { Sort } from "$src/lib/list/sort";
    import { loc } from "$src/lib/loc";
    import BulanciWebLink from "../BulanciWebLink.svelte";
    import { authorHref, authorSort, formatInlineHtml, type AuthorSortKey } from "./authorList";

    interface Props {
        authors: BulanciAuthor[];
        sort: Sort<AuthorSortKey>;
        onsort: (sort: Sort<AuthorSortKey>) => void;
    }

    let { authors, sort, onsort }: Props = $props();
</script>

<div class="data-table-scroll">
    <table class="data-table">
        <thead data-pagefind-ignore>
            <tr>
                <SortableHeader
                    key="name"
                    label={{ cs: "Autor", en: "Author" }}
                    {sort}
                    spec={authorSort}
                    {onsort} />
                <SortableHeader
                    key="maps"
                    label={{ cs: "Mapy", en: "Maps" }}
                    numeric
                    {sort}
                    spec={authorSort}
                    {onsort} />
                <th><Loc cs="Weby" en="Websites" /></th>
                <th><Loc cs="Klany" en="Clans" /></th>
                <th><Loc cs="Popis" en="Description" /></th>
            </tr>
        </thead>
        <tbody>
            {#each authors as author (author.slug)}
                {@const description = author.description && loc(author.description)}
                <tr>
                    <td class="name">
                        <a href={authorHref(author.name)}>{author.name}</a>
                        {#if author.aliases.length}
                            <span class="aliases">{author.aliases.join(", ")}</span>
                        {/if}
                    </td>
                    <td class="number">
                        {#if author.mapCount}{author.mapCount}{:else}<NoValue />{/if}
                    </td>
                    <td class="webs">
                        {#each author.webs as web (web.domain)}
                            <span><BulanciWebLink {...web} showName={false} /></span>
                        {:else}
                            <NoValue />
                        {/each}
                    </td>
                    <td>
                        {#each author.clans as clan, i (clan)}
                            {#if i > 0},{" "}{/if}<a href={authorHref(clan)}>{clan}</a>
                        {:else}
                            <NoValue />
                        {/each}
                    </td>
                    <td class="description">
                        {#if description}
                            <!-- Cut off after two lines; the whole text is on the author's page -->
                            <span class="clamped" title={description.replace(/<[^>]*>/g, "")}
                                >{@html formatInlineHtml(description)}</span>
                        {:else}
                            <NoValue />
                        {/if}
                    </td>
                </tr>
            {/each}
        </tbody>
    </table>
</div>

<style>
    .name {
        min-width: 8em;
    }

    .name a {
        font-weight: 600;
    }

    .aliases {
        display: block;
        color: var(--color-text-muted);
        font-size: 0.85em;
    }

    .number {
        text-align: right;
    }

    .webs span {
        display: block;
        font-size: 0.9em;
    }

    .description {
        min-width: 16em;
        font-size: 0.9em;
    }

    .clamped {
        display: -webkit-box;
        overflow: hidden;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        line-clamp: 2;
    }
</style>
