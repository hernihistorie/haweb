<script lang="ts">
    import Logo from "#lib/components/Logo.svelte";
    import Loc from "#lib/components/Loc.svelte";
    import NoValue from "#lib/components/list/NoValue.svelte";
    import SortableHeader from "#lib/components/list/SortableHeader.svelte";
    import type { Sort } from "$src/lib/list/sort";
    import { MAGDB_ORIGIN, magazinePath, type CatalogMagazine } from "$src/lib/magdb";
    import { localizeHref } from "$src/lib/paraglide/runtime";
    import { catalogSort, yearRange, type CatalogSortKey } from "./catalogList";

    interface Props {
        magazines: CatalogMagazine[];
        sort: Sort<CatalogSortKey>;
        onsort: (sort: Sort<CatalogSortKey>) => void;
    }

    let { magazines, sort, onsort }: Props = $props();

    const href = (magazine: CatalogMagazine) =>
        localizeHref(magazinePath(magazine.slug ?? magazine.id));
</script>

<div class="data-table-scroll">
    <table class="data-table">
        <thead data-pagefind-ignore>
            <tr>
                <th><Loc cs="Logo" en="Logo" /></th>
                <SortableHeader
                    key="title"
                    label={{ cs: "Název", en: "Title" }}
                    {sort}
                    spec={catalogSort}
                    {onsort} />
                <th><Loc cs="Vydavatel" en="Publisher" /></th>
                <SortableHeader
                    key="years"
                    label={{ cs: "Roky", en: "Years" }}
                    {sort}
                    spec={catalogSort}
                    {onsort} />
                <SortableHeader
                    key="issues"
                    label={{ cs: "Čísla", en: "Issues" }}
                    numeric
                    {sort}
                    spec={catalogSort}
                    {onsort} />
                <SortableHeader
                    key="have"
                    label={{ cs: "Máme", en: "We have" }}
                    hint={{
                        cs: "Počet čísel, která máme ve sbírce alespoň v jedné verzi.",
                        en: "Number of issues we have in our collection, in at least one version.",
                    }}
                    numeric
                    {sort}
                    spec={catalogSort}
                    {onsort} />
            </tr>
        </thead>
        <tbody>
            {#each magazines as magazine (magazine.id)}
                {@const years = yearRange(magazine)}
                <tr>
                    <td class="logo-cell">
                        {#if magazine.logos?.length}
                            <a href={href(magazine)} tabindex="-1" aria-hidden="true">
                                <Logo
                                    logo={magazine.logos[0]}
                                    origin={MAGDB_ORIGIN}
                                    title={magazine.title} />
                            </a>
                        {:else}
                            <NoValue />
                        {/if}
                    </td>
                    <td class="title"><a href={href(magazine)}>{magazine.title}</a></td>
                    <td class="issuers">
                        {#each magazine.issuers ?? [] as issuer (issuer)}
                            <span>{issuer}</span>
                        {:else}
                            <NoValue />
                        {/each}
                    </td>
                    <td class="years"
                        >{#if years}{years}{:else}<NoValue />{/if}</td>
                    <td class="count">
                        {#if magazine.issue_count}{magazine.issue_count}{:else}<NoValue />{/if}
                    </td>
                    <td class="count">
                        {#if magazine.issue_count && magazine.have_count != null}
                            {magazine.have_count}&nbsp;/&nbsp;{magazine.issue_count}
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
    td {
        vertical-align: middle;
    }

    .logo-cell {
        width: 140px;
        min-width: 80px;
        text-align: center;
        --logo-max-height: 48px;
    }

    .logo-cell a {
        display: block;
    }

    .logo-cell :global(img) {
        max-width: 100%;
    }

    .title {
        font-weight: 600;
    }

    .years {
        white-space: nowrap;
    }

    .count {
        text-align: right;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
    }

    /* Each publisher goes on its own line */
    .issuers span {
        display: block;
    }
</style>
