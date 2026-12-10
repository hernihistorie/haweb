<script lang="ts">
    import { localizeHref } from "#lib/paraglide/runtime.js";
    import AdjacentNav, { type AdjacentLink } from "$src/lib/components/AdjacentNav.svelte";
    import Meta from "$src/lib/components/layout/Meta.svelte";
    import Loc from "$src/lib/components/Loc.svelte";
    import MagazineIssueDetails from "$src/lib/components/magazines/MagazineIssueDetails.svelte";
    import MagazineIssueVersionBox from "$src/lib/components/magazines/MagazineIssueVersionBox.svelte";
    import MagazinesMenu from "$src/lib/components/magazines/MagazinesMenu.svelte";
    import MagazineTranscription from "$src/lib/components/magazines/MagazineTranscription.svelte";
    import { setTranscriptionHref } from "$src/lib/components/magazines/transcriptionHrefContext";
    import {
        issueLabel,
        issuePath,
        magdbFileId,
        MAGDB_ORIGIN,
        type IssueIdentity,
        type MagazineIssue,
        type MagDBFile,
    } from "$src/lib/magdb";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();

    const magazineId = $derived(data.magazine.slug ?? data.magazine.id);
    const magazineHref = $derived(`/magazines/catalog/${magazineId}/`);
    const title = $derived(`${data.issue.current_magazine_name} ${issueLabel(data.issue)}`);

    type IssueLink = IssueIdentity & Pick<MagazineIssue, "current_magazine_name">;
    const issueLink = (issue: IssueLink | undefined): AdjacentLink | undefined =>
        issue && {
            href: localizeHref(issuePath(magazineId, issue)),
            title: `${issue.current_magazine_name} ${issueLabel(issue)}`,
        };
    const previous = $derived(issueLink(data.previous));
    const next = $derived(issueLink(data.next));
    const hasScans = $derived(
        data.issue.versions.some(
            (version) => version.cover_pages.length > 0 || version.index_pages.length > 0,
        ),
    );

    /** The first cover scan, for the image of the search result */
    const cover = $derived(data.issue.versions.flatMap((version) => version.cover_pages)[0]);

    /** The transcription of a scan, if there is one */
    function transcriptionOf(file: MagDBFile) {
        const fileId = magdbFileId(file);
        return fileId === null ? null : (data.transcriptions[fileId] ?? null);
    }

    setTranscriptionHref((file) => {
        const transcription = transcriptionOf(file);
        return transcription ? `#transcription-${transcription.fileId}` : undefined;
    });
</script>

<Meta {title} />

<svelte:head>
    <meta data-pagefind-filter="magazine[content]" content={data.magazine.title} />
    {#if cover}
        <meta
            data-pagefind-meta="image[content]"
            content={`${MAGDB_ORIGIN}/${cover.thumbnail_path}`} />
    {/if}
</svelte:head>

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

<div class="top-nav">
    <AdjacentNav {previous} {next} variant="compact" />
</div>

<h2>
    {data.issue.current_magazine_name} <em>{issueLabel(data.issue)}</em>
</h2>

<div data-pagefind-ignore>
    <MagazineIssueDetails
        issue={data.issue}
        issueScanTemplate={data.magazine.url_issue_scan_template}
        inline />
</div>

{#each data.issue.versions as version (version.id)}
    <section class="version">
        <div data-pagefind-ignore>
            <MagazineIssueVersionBox {version} sole={data.issue.versions.length === 1} />
        </div>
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
    <p class="text-secondary" data-pagefind-ignore>
        <Loc
            cs="Obálku a obsah tohoto čísla zatím nemáme naskenované."
            en="We have not scanned the cover and contents of this issue yet." />
    </p>
{/if}

<AdjacentNav
    {previous}
    {next}
    previousLabel={{ cs: "Předchozí číslo", en: "Previous issue" }}
    nextLabel={{ cs: "Následující číslo", en: "Next issue" }} />

<style>
    .breadcrumb {
        margin: 1em 0 0;
        font-size: 0.9em;
        color: var(--color-secondary);
    }

    .top-nav {
        margin: 0.5em 0;
        font-size: 0.9em;
    }

    h2 {
        margin-top: 0.5em;
    }

    .version {
        margin: 2em 0;
    }
</style>
