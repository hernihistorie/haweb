<script lang="ts">
    import type { BulanciAuthor } from "$src/data/bulanci/authors.server";
    import { bulanciSlug } from "$src/data/bulanci/slug";
    import Loc from "#lib/components/Loc.svelte";
    import Pagination from "#lib/components/Pagination.svelte";
    import ListSummary from "#lib/components/list/ListSummary.svelte";
    import ListToolbar from "#lib/components/list/ListToolbar.svelte";
    import SearchInput from "#lib/components/list/SearchInput.svelte";
    import SortSelect from "#lib/components/list/SortSelect.svelte";
    import ViewToggle, { GALLERY_VIEW, TABLE_VIEW } from "#lib/components/list/ViewToggle.svelte";
    import { ListParams } from "$src/lib/list/listParams.svelte";
    import { matchesSearch, searchText } from "$src/lib/list/search";
    import { loc } from "$src/lib/loc";
    import { PAGE_SIZE } from "../maps/mapList";
    import AuthorGallery from "./AuthorGallery.svelte";
    import AuthorTable from "./AuthorTable.svelte";
    import { authorSort, compareAuthors } from "./authorList";

    interface Props {
        authors: BulanciAuthor[];
        /** Clans, for filtering by membership */
        clans: BulanciAuthor[];
    }

    let { authors, clans }: Props = $props();

    const list = new ListParams();

    const viewOptions = [GALLERY_VIEW, TABLE_VIEW];
    const view = $derived(list.view(viewOptions.map((option) => option.value)));
    const sort = $derived(list.sort(authorSort));
    const has = $derived(list.get("has"));
    const clan = $derived(list.get("clan"));

    const searchIndex = $derived(
        new Map(authors.map((author) => [author, searchText([author.name, ...author.aliases])])),
    );

    const hasOptions = [
        { value: "web", label: { cs: "S vlastním webem", en: "With a website" } },
        { value: "maps", label: { cs: "S mapami", en: "With maps" } },
    ];

    const matchesHas = (author: BulanciAuthor, value: string): boolean =>
        value === "web" ? author.webs.length > 0 : value === "maps" ? author.mapCount > 0 : true;

    const clanOptions = $derived(
        clans.map((clan) => ({
            slug: clan.slug,
            name: clan.name,
            count: authors.filter((author) => author.clans.includes(clan.name)).length,
        })),
    );

    const filteredAuthors = $derived(
        authors
            .filter((author) => {
                if (!matchesHas(author, has)) return false;
                if (clan && !author.clans.some((name) => bulanciSlug(name) === clan)) return false;
                return matchesSearch(searchIndex.get(author)!, list.terms);
            })
            .sort((a, b) => compareAuthors(a, b, sort)),
    );

    const pageCount = $derived(Math.max(1, Math.ceil(filteredAuthors.length / PAGE_SIZE)));
    const currentPage = $derived(list.page(pageCount));
    const pageStart = $derived((currentPage - 1) * PAGE_SIZE);
    const pageAuthors = $derived(filteredAuthors.slice(pageStart, pageStart + PAGE_SIZE));

    const sortOptions = [
        { value: "-maps", label: { cs: "Nejvíce map", en: "Most maps" } },
        { value: "maps", label: { cs: "Nejméně map", en: "Fewest maps" } },
        { value: "name", label: { cs: "Jméno A–Z", en: "Name A–Z" } },
        { value: "-name", label: { cs: "Jméno Z–A", en: "Name Z–A" } },
    ];
</script>

<section id="authors" class="author-list">
    <ListToolbar>
        <SearchInput
            {list}
            placeholder={{ cs: "Hledat jméno nebo přezdívku…", en: "Search names…" }}
            label={{ cs: "Hledat autory", en: "Search authors" }} />

        <select
            aria-label={loc({ cs: "Typ autora", en: "Kind of author" })}
            value={has}
            onchange={(e) => list.set({ has: e.currentTarget.value })}>
            <option value="">{loc({ cs: "Všichni autoři", en: "All authors" })}</option>
            {#each hasOptions as option (option.value)}
                <option value={option.value}>
                    {loc(option.label)}
                    <span class="count"
                        >({authors.filter((author) => matchesHas(author, option.value))
                            .length})</span>
                </option>
            {/each}
        </select>

        <select
            aria-label={loc({ cs: "Klan", en: "Clan" })}
            value={clan}
            onchange={(e) => list.set({ clan: e.currentTarget.value })}>
            <option value="">{loc({ cs: "Všechny klany", en: "All clans" })}</option>
            {#each clanOptions as option (option.slug)}
                <option value={option.slug} disabled={option.count === 0}>
                    {option.name} <span class="count">({option.count})</span>
                </option>
            {/each}
        </select>

        <SortSelect {list} spec={authorSort} options={sortOptions} />

        <ViewToggle {list} options={viewOptions} value={view} />
    </ListToolbar>

    <ListSummary>
        {#if filteredAuthors.length === 0}
            <Loc
                cs="Žádní autoři neodpovídají zadaným filtrům."
                en="No authors match the filters." />
        {:else}
            <Loc cs="Autoři" en="Authors" />
            {pageStart + 1}–{pageStart + pageAuthors.length}
            <Loc cs="z" en="of" />
            {filteredAuthors.length}
        {/if}
        {#snippet pagination()}
            <Pagination
                bind:page={() => currentPage, (page) => list.setPage(page)}
                {pageCount}
                scrollTarget="#authors" />
        {/snippet}
    </ListSummary>

    {#if view === "gallery"}
        <AuthorGallery authors={pageAuthors} />
    {:else}
        <AuthorTable
            authors={pageAuthors}
            {sort}
            onsort={(sort) => list.setSort(authorSort, sort)} />
    {/if}

    <Pagination
        bind:page={() => currentPage, (page) => list.setPage(page)}
        {pageCount}
        scrollTarget="#authors" />
</section>

<style>
    .author-list {
        scroll-margin-top: 1em;
    }
</style>
