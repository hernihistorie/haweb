<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import ListSummary from "#lib/components/list/ListSummary.svelte";
    import ListToolbar from "#lib/components/list/ListToolbar.svelte";
    import SearchInput from "#lib/components/list/SearchInput.svelte";
    import SortSelect from "#lib/components/list/SortSelect.svelte";
    import ViewToggle, { GALLERY_VIEW, TABLE_VIEW } from "#lib/components/list/ViewToggle.svelte";
    import MagazineBlock from "#lib/components/magazines/MagazineBlock.svelte";
    import { ListParams } from "$src/lib/list/listParams.svelte";
    import { matchesSearch, searchText } from "$src/lib/list/search";
    import { loc } from "$src/lib/loc";
    import type { CatalogMagazine } from "$src/lib/magdb";
    import CatalogTable from "./CatalogTable.svelte";
    import { catalogSort, compareMagazines, magazineCountLabel } from "./catalogList";

    let { magazines }: { magazines: CatalogMagazine[] } = $props();

    const list = new ListParams();

    const viewOptions = [GALLERY_VIEW, TABLE_VIEW];
    const view = $derived(list.view(viewOptions.map((option) => option.value)));
    const sort = $derived(list.sort(catalogSort));

    const searchIndex = $derived(
        new Map(
            magazines.map((magazine) => [
                magazine,
                searchText([magazine.title, magazine.description, ...(magazine.issuers ?? [])]),
            ]),
        ),
    );

    const filteredMagazines = $derived(
        magazines
            .filter((magazine) => matchesSearch(searchIndex.get(magazine)!, list.terms))
            .sort((a, b) => compareMagazines(a, b, sort)),
    );

    const sortOptions = [
        { value: "title", label: { cs: "Název A–Z", en: "Title A–Z" } },
        { value: "-title", label: { cs: "Název Z–A", en: "Title Z–A" } },
        { value: "years", label: { cs: "Nejstarší", en: "Oldest" } },
        { value: "-years", label: { cs: "Nejnovější", en: "Newest" } },
        { value: "-issues", label: { cs: "Nejvíce čísel", en: "Most issues" } },
        { value: "issues", label: { cs: "Nejméně čísel", en: "Fewest issues" } },
        { value: "-have", label: { cs: "Nejvíce čísel ve sbírce", en: "Most issues we have" } },
        { value: "have", label: { cs: "Nejméně čísel ve sbírce", en: "Fewest issues we have" } },
    ];
</script>

<section id="magazines" class="catalog-list">
    <ListToolbar>
        <SearchInput
            {list}
            placeholder={{ cs: "Hledat název, vydavatele…", en: "Search title, publisher…" }}
            label={{ cs: "Hledat časopisy", en: "Search magazines" }} />

        <SortSelect {list} spec={catalogSort} options={sortOptions} />

        <ViewToggle {list} options={viewOptions} value={view} />
    </ListToolbar>

    <ListSummary>
        {#if filteredMagazines.length === 0}
            <Loc cs="Žádné časopisy neodpovídají hledání." en="No magazines match the search." />
        {:else if filteredMagazines.length < magazines.length}
            {loc(magazineCountLabel(filteredMagazines.length))}
            <Loc cs="z" en="of" />
            {magazines.length}
        {:else}
            {loc(magazineCountLabel(magazines.length))}
        {/if}
    </ListSummary>

    {#if view === "table"}
        {#if filteredMagazines.length}
            <CatalogTable
                magazines={filteredMagazines}
                {sort}
                onsort={(sort) => list.setSort(catalogSort, sort)} />
        {/if}
    {:else}
        <div class="gallery">
            {#each filteredMagazines as magazine (magazine.id)}
                <MagazineBlock {magazine} />
            {/each}
        </div>
    {/if}
</section>

<style>
    .catalog-list {
        scroll-margin-top: 1em;
    }

    .gallery {
        display: flex;
        flex-wrap: wrap;
        gap: 2em;
        justify-content: flex-start;
    }
</style>
