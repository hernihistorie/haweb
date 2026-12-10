<script lang="ts">
    import { localizeHref } from "#lib/paraglide/runtime.js";
    import Meta from "$src/lib/components/layout/Meta.svelte";
    import Loc from "$src/lib/components/Loc.svelte";
    import MagazineIssueAdjacentNav from "$src/lib/components/magazines/MagazineIssueAdjacentNav.svelte";
    import MagazineIssueDetails from "$src/lib/components/magazines/MagazineIssueDetails.svelte";
    import MagazineIssueVersionBox from "$src/lib/components/magazines/MagazineIssueVersionBox.svelte";
    import MagazinesMenu from "$src/lib/components/magazines/MagazinesMenu.svelte";
    import MagazineTranscription from "$src/lib/components/magazines/MagazineTranscription.svelte";
    import { issueLabel, magdbFileId, type MagDBFile } from "$src/lib/magdb";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();

    const magazineId = $derived(data.magazine.slug ?? data.magazine.id);
    const magazineHref = $derived(`/magazines/catalog/${magazineId}/`);
    const title = $derived(`${data.issue.current_magazine_name} ${issueLabel(data.issue)}`);
    const hasScans = $derived(
        data.issue.versions.some(
            (version) => version.cover_pages.length > 0 || version.index_pages.length > 0,
        ),
    );

    /** The transcription of a scan, if there is one */
    function transcriptionOf(file: MagDBFile) {
        const fileId = magdbFileId(file);
        return fileId === null ? null : (data.transcriptions[fileId] ?? null);
    }
</script>

<Meta {title} />

<MagazinesMenu />

<nav class="breadcrumb" data-pagefind-ignore>
    <a href={localizeHref("/magazines/catalog/")}><Loc cs="Katalog" en="Catalog" /></a>
    ›
    <a href={localizeHref(magazineHref)}>{data.magazine.title}</a>
    {#if data.year}
        ›
        <a href={localizeHref(`${magazineHref}?year=${encodeURIComponent(data.year)}`)}>
            {#if data.year === "Speciály"}
                <Loc cs="Speciály" en="Special issues" />
            {:else}
                {data.year}
            {/if}
        </a>
    {/if}
</nav>

<MagazineIssueAdjacentNav {magazineId} previous={data.previous} next={data.next} compact />

<h2>
    {data.issue.current_magazine_name} <em>{issueLabel(data.issue)}</em>
</h2>

<MagazineIssueDetails
    issue={data.issue}
    issueScanTemplate={data.magazine.url_issue_scan_template}
    inline />

{#each data.issue.versions as version (version.id)}
    <section class="version">
        <MagazineIssueVersionBox {version} sole={data.issue.versions.length === 1} />
        {#each [...version.cover_pages, ...version.index_pages] as file (file.path)}
            {@const transcription = transcriptionOf(file)}
            {#if transcription}
                <MagazineTranscription
                    {transcription}
                    versionNameSuffix={data.issue.versions.length > 1
                        ? version.name_suffix || null
                        : null} />
            {/if}
        {/each}
    </section>
{/each}

{#if !hasScans}
    <p class="text-secondary">
        <Loc
            cs="Obálku a obsah tohoto čísla zatím nemáme naskenované."
            en="We have not scanned the cover and contents of this issue yet." />
    </p>
{/if}

<MagazineIssueAdjacentNav {magazineId} previous={data.previous} next={data.next} />

<style>
    .breadcrumb {
        margin: 1em 0 0;
        font-size: 0.9em;
        color: var(--color-secondary);
    }

    h2 {
        margin-top: 0.5em;
    }

    .version {
        margin: 2em 0;
    }
</style>
