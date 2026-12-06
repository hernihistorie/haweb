<script lang="ts">
    import type { BulanciMap } from "$src/data/bulanci/maps.server";
    import { bulanciPlaceGroup, type BulanciPlaceGroup } from "$src/data/bulanci/places";
    import Loc from "#lib/components/Loc.svelte";
    import Pagination from "#lib/components/Pagination.svelte";
    import ListSummary from "#lib/components/list/ListSummary.svelte";
    import ListToolbar from "#lib/components/list/ListToolbar.svelte";
    import SearchInput from "#lib/components/list/SearchInput.svelte";
    import SortSelect from "#lib/components/list/SortSelect.svelte";
    import ViewToggle, { GALLERY_VIEW, TABLE_VIEW } from "#lib/components/list/ViewToggle.svelte";
    import { ListParams } from "$src/lib/list/listParams.svelte";
    import { compareStrings, matchesSearch, searchText } from "$src/lib/list/search";
    import { loc } from "$src/lib/loc";
    import MapGallery from "./MapGallery.svelte";
    import MapTable from "./MapTable.svelte";
    import { compareMaps, mapSort, PAGE_SIZE, UNKNOWN } from "./mapList";

    interface Props {
        maps: BulanciMap[];
        /** Hidden when the maps are all by one author */
        authorFilter?: boolean;
    }

    let { maps, authorFilter = true }: Props = $props();

    const list = new ListParams();

    const viewOptions = [GALLERY_VIEW, TABLE_VIEW];
    const view = $derived(list.view(viewOptions.map((option) => option.value)));
    const sort = $derived(list.sort(mapSort));
    const author = $derived(list.get("author"));
    const year = $derived(list.get("year"));
    const place = $derived(list.get("place"));

    const searchIndex = $derived(
        new Map(
            maps.map((map) => [
                map,
                searchText([map.name, map.filename, ...map.authors, map.music]),
            ]),
        ),
    );

    const authorOptions = $derived(
        [...new Set(maps.flatMap((map) => map.authors))]
            .map((name) => ({
                name,
                count: maps.filter((map) => map.authors.includes(name)).length,
            }))
            .sort((a, b) => compareStrings(a.name, b.name)),
    );
    const unknownAuthorCount = $derived(maps.filter((map) => map.authors.length === 0).length);

    const yearOptions = $derived(
        [...new Set(maps.map((map) => map.year).filter((year) => year !== null))]
            .sort((a, b) => a - b)
            .map((year) => ({ year, count: maps.filter((map) => map.year === year).length })),
    );
    const unknownYearCount = $derived(maps.filter((map) => map.year === null).length);

    /** Keys of the place groups each map was found in */
    const placeKeys = $derived(
        new Map(
            maps.map((map) => [
                map,
                new Set(map.placesOfOccurrence.map((place) => bulanciPlaceGroup(place).key)),
            ]),
        ),
    );

    /** Websites and cloud storage services, each sorted by the number of maps */
    const placeOptions = $derived.by(() => {
        const options = new Map<string, BulanciPlaceGroup & { count: number }>();
        for (const map of maps) {
            const groups = new Map(
                map.placesOfOccurrence.map((place) => {
                    const group = bulanciPlaceGroup(place);
                    return [group.key, group];
                }),
            );
            for (const group of groups.values()) {
                const option = options.get(group.key) ?? { ...group, count: 0 };
                option.count++;
                options.set(group.key, option);
            }
        }
        const sorted = [...options.values()].sort(
            (a, b) => b.count - a.count || compareStrings(a.name, b.name),
        );
        return {
            webs: sorted.filter((option) => !option.storage),
            storage: sorted.filter((option) => option.storage),
        };
    });
    const unknownPlaceCount = $derived(
        maps.filter((map) => map.placesOfOccurrence.length === 0).length,
    );

    const filteredMaps = $derived(
        maps
            .filter((map) => {
                if (
                    author === UNKNOWN
                        ? map.authors.length > 0
                        : author && !map.authors.includes(author)
                ) {
                    return false;
                }
                if (
                    year === UNKNOWN ? map.year !== null : year && map.year !== parseInt(year, 10)
                ) {
                    return false;
                }
                if (
                    place === UNKNOWN
                        ? map.placesOfOccurrence.length > 0
                        : place && !placeKeys.get(map)!.has(place)
                ) {
                    return false;
                }
                return matchesSearch(searchIndex.get(map)!, list.terms);
            })
            .sort((a, b) => compareMaps(a, b, sort)),
    );

    const pageCount = $derived(Math.max(1, Math.ceil(filteredMaps.length / PAGE_SIZE)));
    const currentPage = $derived(list.page(pageCount));
    const pageStart = $derived((currentPage - 1) * PAGE_SIZE);
    const pageMaps = $derived(filteredMaps.slice(pageStart, pageStart + PAGE_SIZE));

    const sortOptions = [
        { value: "-places", label: { cs: "Nejvíce výskytů", en: "Most occurrences" } },
        { value: "places", label: { cs: "Nejméně výskytů", en: "Fewest occurrences" } },
        { value: "name", label: { cs: "Název A–Z", en: "Name A–Z" } },
        { value: "-name", label: { cs: "Název Z–A", en: "Name Z–A" } },
        { value: "year", label: { cs: "Nejstarší", en: "Oldest" } },
        { value: "-year", label: { cs: "Nejnovější", en: "Newest" } },
        { value: "author", label: { cs: "Autor A–Z", en: "Author A–Z" } },
        { value: "-author", label: { cs: "Autor Z–A", en: "Author Z–A" } },
    ];
</script>

<section id="maps" class="map-list">
    <ListToolbar>
        <SearchInput
            {list}
            placeholder={{ cs: "Hledat název, autora, hudbu…", en: "Search name, author, music…" }}
            label={{ cs: "Hledat mapy", en: "Search maps" }} />

        {#if authorFilter}
            <select
                aria-label={loc({ cs: "Autor", en: "Author" })}
                value={author}
                onchange={(e) => list.set({ author: e.currentTarget.value })}>
                <option value="">{loc({ cs: "Všichni autoři", en: "All authors" })}</option>
                <option value={UNKNOWN}>
                    {loc({ cs: "Neznámý autor", en: "Unknown author" })}
                    <span class="count">({unknownAuthorCount})</span>
                </option>
                {#each authorOptions as option (option.name)}
                    <option value={option.name}>
                        {option.name} <span class="count">({option.count})</span>
                    </option>
                {/each}
            </select>
        {/if}

        <select
            aria-label={loc({ cs: "Rok", en: "Year" })}
            value={year}
            onchange={(e) => list.set({ year: e.currentTarget.value })}>
            <option value="">{loc({ cs: "Všechny roky", en: "All years" })}</option>
            {#each yearOptions as option (option.year)}
                <option value={String(option.year)}>
                    {option.year} <span class="count">({option.count})</span>
                </option>
            {/each}
            <option value={UNKNOWN}>
                {loc({ cs: "Neznámý rok", en: "Unknown year" })}
                <span class="count">({unknownYearCount})</span>
            </option>
        </select>

        <select
            aria-label={loc({ cs: "Výskyt", en: "Found in" })}
            value={place}
            onchange={(e) => list.set({ place: e.currentTarget.value })}>
            <option value="">{loc({ cs: "Všechny výskyty", en: "Found anywhere" })}</option>
            <optgroup label={loc({ cs: "Weby", en: "Websites" })}>
                {#each placeOptions.webs as option (option.key)}
                    <option value={option.key}>
                        {option.name} <span class="count">({option.count})</span>
                    </option>
                {/each}
            </optgroup>
            <optgroup label={loc({ cs: "Úložiště", en: "File hosting" })}>
                {#each placeOptions.storage as option (option.key)}
                    <option value={option.key}>
                        {option.name} <span class="count">({option.count})</span>
                    </option>
                {/each}
            </optgroup>
            {#if unknownPlaceCount}
                <option value={UNKNOWN}>
                    {loc({ cs: "Neznámý výskyt", en: "Unknown origin" })}
                    <span class="count">({unknownPlaceCount})</span>
                </option>
            {/if}
        </select>

        <SortSelect {list} spec={mapSort} options={sortOptions} />

        <ViewToggle {list} options={viewOptions} value={view} />
    </ListToolbar>

    <ListSummary>
        {#if filteredMaps.length === 0}
            <Loc cs="Žádné mapy neodpovídají zadaným filtrům." en="No maps match the filters." />
        {:else}
            <Loc cs="Mapy" en="Maps" />
            {pageStart + 1}–{pageStart + pageMaps.length}
            <Loc cs="z" en="of" />
            {filteredMaps.length}
        {/if}
        {#snippet pagination()}
            <Pagination
                bind:page={() => currentPage, (page) => list.setPage(page)}
                {pageCount}
                scrollTarget="#maps" />
        {/snippet}
    </ListSummary>

    {#if view === "gallery"}
        <MapGallery maps={pageMaps} />
    {:else}
        <MapTable maps={pageMaps} {sort} onsort={(sort) => list.setSort(mapSort, sort)} />
    {/if}

    <Pagination
        bind:page={() => currentPage, (page) => list.setPage(page)}
        {pageCount}
        scrollTarget="#maps" />
</section>

<style>
    .map-list {
        scroll-margin-top: 1em;
    }
</style>
