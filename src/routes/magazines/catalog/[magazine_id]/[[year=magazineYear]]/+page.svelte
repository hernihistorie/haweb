<script lang="ts">
    import IconQuote from "@lucide/svelte/icons/quote";
    import IconBookOpenText from "@lucide/svelte/icons/book-open-text";
    import IconGlobe from "@lucide/svelte/icons/globe";
    import { onMount } from "svelte";
    import { goto } from "$app/navigation";
    import { page } from "$app/state";
    import { localizeHref } from "#lib/paraglide/runtime.js";
    import Meta from "$src/lib/components/layout/Meta.svelte";
    import Loc from "$src/lib/components/Loc.svelte";
    import MagazineIssueBox from "$src/lib/components/magazines/MagazineIssueBox.svelte";
    import MagazinesMenu from "$src/lib/components/magazines/MagazinesMenu.svelte";
    import MagazineSummary from "$src/lib/components/magazines/MagazineSummary.svelte";
    import MagazineYearNavigation from "$src/lib/components/magazines/MagazineYearNavigation.svelte";
    import { setTranscriptionHref } from "$src/lib/components/magazines/transcriptionHrefContext";
    import { issuePath, magazinePath, magdbFileId, yearLabel } from "$src/lib/magdb";
    import type { PageProps } from "./$types";
    import BulletPoint from "$src/lib/components/BulletPoint.svelte";

    let { data }: PageProps = $props();

    const issuesById = $derived(
        new Map(
            Object.values(data.issues_by_year ?? {})
                .flat()
                .map((issue) => [issue.id, issue]),
        ),
    );

    setTranscriptionHref((file) => {
        const fileId = magdbFileId(file);
        const issueId = fileId === null ? undefined : data.transcriptionIssueIds.get(fileId);
        const issue = issueId === undefined ? undefined : issuesById.get(issueId);
        if (!issue) return undefined;
        const magazineId = data.magazine.slug ?? data.magazine.id;
        return `${localizeHref(issuePath(magazineId, issue))}#transcription-${fileId}`;
    });

    const displayedYear = $derived(data.displayedYear);
    // A year page shows only the issues; the magazine page shows the facts about the magazine
    const isYearPage = $derived(page.params.year !== undefined);

    // Before the year pages, the URL had the year as ?year=1994
    onMount(() => {
        const year = page.url.searchParams.get("year");
        if (year !== null && Object.hasOwn(data.issues_by_year ?? {}, year)) {
            const magazineId = data.magazine.slug ?? data.magazine.id;
            goto(localizeHref(magazinePath(magazineId, year)), { replaceState: true });
        }
    });
</script>

<Meta
    title={{
        cs: `Časopis ${data.magazine.title}`,
        en: `Magazine ${data.magazine.title}`,
    }}
    section={displayedYear ? yearLabel(displayedYear) : undefined} />

<MagazinesMenu />

<h2>
    <Loc cs="Časopis" en="Magazine" /> <em>{data.magazine.title}</em>
</h2>

{#if !isYearPage && (data.magazine.blurb.cs || data.magazine.blurb.en)}
    <blockquote class="blurb">
        <IconQuote size="1em" class="text-secondary" />
        <Loc cs={data.magazine.blurb.cs} en={data.magazine.blurb.en} />
    </blockquote>
{/if}

{#if data.issues_by_year}
    <MagazineYearNavigation
        magazine={data.magazine}
        years={Object.keys(data.issues_by_year)}
        {displayedYear} />

    {#if !displayedYear}
        <div class="guide">
            <small>
                <Loc cs="zvolte ročník" en="select a year" />
            </small>
            <span class="arrow">⤴</span>
        </div>
    {/if}
{/if}

{#if !isYearPage}
    <p>
        <Loc cs={data.magazine.description.cs} en={data.magazine.description.en} />
    </p>
{/if}

{#if data.magazine.links.archive_org && data.magazine.links.archive_org.trim() !== ""}
    <p>
        <IconBookOpenText size="1em" class="text-secondary" />
        <Loc>
            {#snippet cs()}
                Naše skeny tohoto časopisu jsou dostupné na <a
                    href={data.magazine.links.archive_org}>Internet Archive</a
                >.
            {/snippet}
            {#snippet en()}
                Our scans of this magazine are available on <a
                    href={data.magazine.links.archive_org}>Internet Archive</a
                >.
            {/snippet}
        </Loc>
    </p>
{/if}

{#if data.issues_by_year && !isYearPage}
    <MagazineSummary
        issues={Object.values(data.issues_by_year).flat()}
        colophons={data.colophons} />
{/if}

{#if !isYearPage && Object.entries(data.magazine.links).some(([key, link]) => key != "archive_org" && link && link.trim() !== "")}
    <p>
        <IconGlobe size="1em" class="text-secondary" />
        <Loc cs="Další informace:" en="More information:" />
        {#each Object.entries(data.magazine.links).filter(([key, link]) => key != "archive_org" && link && link.trim() !== "") as [key, link], i}
            {#if i > 0}
                <BulletPoint class="text-secondary" />
            {/if}
            <a href={link}>
                {#if key === "wikipedia_cs"}
                    <Loc cs="Wikipedie" en="Czech Wikipedia" />
                {:else if key === "wikipedia_en"}
                    <Loc cs="Anglická Wikipedie" en="English Wikipedia" />
                {:else if key === "oldgames_sk"}
                    OldGames.sk
                {:else if key === "ndk_cz"}
                    <Loc cs="Národní digitální knihovna" en="Czech National Digital Library" />
                {:else if key === "dikda_sk"}
                    <Loc
                        cs="Digitálna knižnica a digitálny archív"
                        en="Slovak Digital Library and Digital Archive" />
                {:else if key === "level_archiv"}
                    <Loc cs="Level Archiv" en="Level Archiv" />
                {:else}
                    {key}
                {/if}
            </a>
        {/each}
    </p>
{/if}

{#if data.issues_by_year && displayedYear}
    <section class="thin">
        <ul class="issues unstyled">
            {#each data.issues_by_year[displayedYear] as issue}
                <li>
                    <MagazineIssueBox
                        magazineId={data.magazine.slug ?? data.magazine.id}
                        {issue}
                        issueScanTemplate={data.magazine.url_issue_scan_template} />
                </li>
            {/each}
        </ul>
    </section>
    <MagazineYearNavigation
        magazine={data.magazine}
        years={Object.keys(data.issues_by_year)}
        {displayedYear} />
{/if}

<style>
    .issues {
        margin: 4em 0;
    }

    .guide {
        margin: 1em 280px;
        font-size: 1.2em;
        color: var(--color-secondary);
        user-select: none;
        white-space: nowrap;
    }
    .arrow {
        font-size: 1.5em;
        margin-left: 0.5em;
    }

    @media (max-width: 700px) {
        .guide {
            margin: 1em 2em;
        }
    }
</style>
