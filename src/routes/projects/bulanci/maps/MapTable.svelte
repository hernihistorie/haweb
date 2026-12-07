<script lang="ts">
    import type { BulanciMap, BulanciMapImage } from "$src/data/bulanci/maps.server";
    import Loc from "#lib/components/Loc.svelte";
    import NoValue from "#lib/components/list/NoValue.svelte";
    import SortableHeader from "#lib/components/list/SortableHeader.svelte";
    import type { Sort } from "$src/lib/list/sort";
    import MapImage from "./MapImage.svelte";
    import MapMonitor from "./MapMonitor.svelte";
    import { mapHref, mapSort, type MapSortKey } from "./mapList";
    import { authorHref } from "../authors/authorList";

    interface Props {
        maps: BulanciMap[];
        sort: Sort<MapSortKey>;
        onsort: (sort: Sort<MapSortKey>) => void;
    }

    let { maps, sort, onsort }: Props = $props();
</script>

{#snippet thumb(map: BulanciMap, image: BulanciMapImage | null)}
    <td class="thumb">
        {#if image}
            <a href={mapHref(map)} tabindex="-1" aria-hidden="true">
                <MapMonitor>
                    <MapImage {image} nsfw={map.nsfw} revealable={false} sizes="160px" />
                </MapMonitor>
            </a>
        {:else}
            <NoValue />
        {/if}
    </td>
{/snippet}

<div class="data-table-scroll">
    <table class="data-table">
        <thead data-pagefind-ignore>
            <tr>
                <th><Loc cs="Náhled" en="Preview" /></th>
                <th><Loc cs="Načítací obrazovka" en="Loading screen" /></th>
                <SortableHeader
                    key="name"
                    label={{ cs: "Název", en: "Name" }}
                    {sort}
                    spec={mapSort}
                    {onsort} />
                <SortableHeader
                    key="author"
                    label={{ cs: "Autor", en: "Author" }}
                    {sort}
                    spec={mapSort}
                    {onsort} />
                <SortableHeader
                    key="year"
                    label={{ cs: "Rok", en: "Year" }}
                    {sort}
                    spec={mapSort}
                    {onsort} />
                <th><Loc cs="Hudba" en="Music" /></th>
                <SortableHeader
                    key="places"
                    label={{ cs: "Výskyty", en: "Found in" }}
                    hint={{
                        cs: "Počet webů a balíčků šířených na cloudových úložištích, ve kterých se mapa nacházela.",
                        en: "Number of websites, and of packages shared on cloud storage services, that the map was found in.",
                    }}
                    {sort}
                    spec={mapSort}
                    {onsort} />
            </tr>
        </thead>
        <tbody>
            {#each maps as map (map.filename)}
                <tr>
                    {@render thumb(map, map.screenshot)}
                    {@render thumb(map, map.loadingScreen)}
                    <td class="name"><a href={mapHref(map)}>{map.name}</a></td>
                    <td>
                        {#each map.authors as author, i (author)}
                            {#if i > 0},{" "}{/if}<a href={authorHref(author)}>{author}</a>
                        {:else}
                            <span class="unknown"><Loc cs="neznámý" en="unknown" /></span>
                        {/each}
                    </td>
                    <td
                        >{#if map.year}{map.year}{:else}<NoValue />{/if}</td>
                    <td class="music"
                        >{#if map.music}{map.music}{:else}<NoValue />{/if}</td>
                    <td class="places" title={map.placesOfOccurrence.join("\n")}>
                        {#if map.placesOfOccurrence.length}{map.placesOfOccurrence
                                .length}{:else}<NoValue />{/if}
                    </td>
                </tr>
            {/each}
        </tbody>
    </table>
</div>

<style>
    td {
        vertical-align: middle;
    }

    .thumb {
        width: 160px;
        min-width: 120px;
        text-align: center;
    }

    .thumb a {
        display: block;
    }

    .name {
        font-weight: 600;
    }

    .music {
        font-size: 0.9em;
    }

    .places {
        text-align: right;
        cursor: help;
    }

    .unknown {
        color: var(--color-text-muted);
    }
</style>
