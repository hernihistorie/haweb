<script lang="ts">
    import { MediaQuery } from "svelte/reactivity";
    import Loc from "#lib/components/Loc.svelte";
    import ListSummary from "#lib/components/list/ListSummary.svelte";
    import ListToolbar from "#lib/components/list/ListToolbar.svelte";
    import SearchInput from "#lib/components/list/SearchInput.svelte";
    import SortSelect from "#lib/components/list/SortSelect.svelte";
    import ViewToggle, {
        TABLE_VIEW,
        type ViewOption,
    } from "#lib/components/list/ViewToggle.svelte";
    import { ListParams } from "$src/lib/list/listParams.svelte";
    import { compareStrings, matchesSearch, searchText } from "$src/lib/list/search";
    import { czechPlural, englishPlural, loc } from "$src/lib/loc";
    import type { BulanciWebGraph } from "$src/data/bulanci/webGraph.server";
    import IconChartGantt from "@lucide/svelte/icons/chart-gantt";
    import IconWaypoints from "@lucide/svelte/icons/waypoints";
    import WebGraph from "./WebGraph.svelte";
    import WebTable from "./WebTable.svelte";
    import {
        compareWebs,
        UNKNOWN_HOSTING,
        webSort,
        type BulanciWebListItem,
        type WebView,
    } from "./webList";

    interface Props {
        webs: BulanciWebListItem[];
        graph: BulanciWebGraph;
    }

    let { webs, graph }: Props = $props();

    const list = new ListParams();

    const viewOptions: ViewOption<WebView>[] = [
        { value: "network", label: { cs: "Síť", en: "Network" }, Icon: IconWaypoints },
        { value: "timeline", label: { cs: "Časová osa", en: "Timeline" }, Icon: IconChartGantt },
        TABLE_VIEW,
    ];

    // The graphs are too cramped on phones, so they get the table unless they ask otherwise.
    // Like the URL, it's only read once mounted.
    const narrowScreen = new MediaQuery("max-width: 600px");
    const defaultView: WebView = $derived(
        list.mounted && narrowScreen.current ? "table" : "network",
    );

    const view = $derived(
        list.view(
            viewOptions.map((option) => option.value),
            defaultView,
        ),
    );
    const sort = $derived(list.sort(webSort));
    const hosting = $derived(list.get("hosting"));

    /** Both languages of the description, so that either finds the website */
    const searchIndex = $derived(
        new Map(
            webs.map((web) => [
                web,
                searchText([
                    web.shownName,
                    web.domain,
                    ...web.authors,
                    web.description.cs,
                    web.description.en,
                ]),
            ]),
        ),
    );

    const hostingOptions = $derived.by(() => {
        const options = new Map<string, { key: string; name: string; count: number }>();
        for (const service of webs.flatMap((web) => web.services)) {
            const option = options.get(service.key) ?? { ...service, count: 0 };
            option.count++;
            options.set(service.key, option);
        }
        return [...options.values()].sort(
            (a, b) => b.count - a.count || compareStrings(a.name, b.name),
        );
    });
    const unknownHostingCount = $derived(webs.filter((web) => !web.services.length).length);

    const filteredWebs = $derived(
        webs
            .filter((web) => {
                if (
                    hosting === UNKNOWN_HOSTING
                        ? web.services.length > 0
                        : hosting && !web.services.some((service) => service.key === hosting)
                ) {
                    return false;
                }
                return matchesSearch(searchIndex.get(web)!, list.terms);
            })
            .sort((a, b) => compareWebs(a, b, sort)),
    );

    /** In the graphs, websites that don't match the filters are only dimmed */
    const matching = $derived(
        filteredWebs.length < webs.length ? new Set(filteredWebs.map((web) => web.id)) : null,
    );

    const sortOptions = [
        { value: "year", label: { cs: "Nejstarší", en: "Oldest" } },
        { value: "-year", label: { cs: "Nejnovější", en: "Newest" } },
        { value: "name", label: { cs: "Název A–Z", en: "Name A–Z" } },
        { value: "-name", label: { cs: "Název Z–A", en: "Name Z–A" } },
        { value: "-maps", label: { cs: "Nejvíce map", en: "Most maps" } },
        { value: "maps", label: { cs: "Nejméně map", en: "Fewest maps" } },
    ];

    const countLabel = $derived({
        cs: `${filteredWebs.length} ${czechPlural(filteredWebs.length, "web", "weby", "webů")}`,
        en: `${filteredWebs.length} ${englishPlural(filteredWebs.length, "website", "websites")}`,
    });
</script>

<section id="webs" class="web-list">
    <ListToolbar>
        <SearchInput
            {list}
            placeholder={{
                cs: "Hledat název, adresu, autora, popis…",
                en: "Search name, address, author, description…",
            }}
            label={{ cs: "Hledat weby", en: "Search websites" }} />

        <select
            aria-label={loc({ cs: "Hosting", en: "Hosting" })}
            value={hosting}
            onchange={(e) => list.set({ hosting: e.currentTarget.value })}>
            <option value="">{loc({ cs: "Všechny hostingy", en: "All hosting" })}</option>
            {#each hostingOptions as option (option.key)}
                <option value={option.key}>
                    {option.name} <span class="count">({option.count})</span>
                </option>
            {/each}
            {#if unknownHostingCount}
                <option value={UNKNOWN_HOSTING}>
                    {loc({ cs: "Neznámý / vlastní", en: "Unknown / own" })}
                    <span class="count">({unknownHostingCount})</span>
                </option>
            {/if}
        </select>

        {#if view === "table"}
            <SortSelect {list} spec={webSort} options={sortOptions} />
        {/if}

        <ViewToggle {list} options={viewOptions} value={view} defaultValue={defaultView} />
    </ListToolbar>

    <ListSummary>
        {#if filteredWebs.length === 0}
            <Loc
                cs="Žádné weby neodpovídají zadaným filtrům."
                en="No websites match the filters." />
        {:else if filteredWebs.length < webs.length}
            {loc(countLabel)}
            <Loc cs="z" en="of" />
            {webs.length}
        {:else}
            {loc(countLabel)}
        {/if}
    </ListSummary>

    {#if view !== "table"}
        <WebGraph {webs} {graph} {view} {matching} />
    {:else if filteredWebs.length}
        <WebTable webs={filteredWebs} {sort} onsort={(sort) => list.setSort(webSort, sort)} />
    {/if}
</section>

<style>
    .web-list {
        scroll-margin-top: 1em;
    }
</style>
