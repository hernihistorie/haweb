<script lang="ts">
    import Capsule from "#lib/components/Capsule.svelte";
    import Loc from "#lib/components/Loc.svelte";
    import InterviewStatusCapsule from "#lib/components/interviews/InterviewStatusCapsule.svelte";
    import PersonImage from "#lib/components/interviews/PersonImage.svelte";
    import NoValue from "#lib/components/list/NoValue.svelte";
    import SortableHeader from "#lib/components/list/SortableHeader.svelte";
    import WipBadge from "#lib/components/project/WipBadge.svelte";
    import { formatPostDate } from "$src/lib/datetime";
    import { isInterviewWip } from "$src/lib/interviews";
    import type { Sort } from "$src/lib/list/sort";
    import { loc } from "$src/lib/loc";
    import { localizeHref } from "$src/lib/paraglide/runtime";
    import type { InterviewData } from "$src/types";
    import IconMic from "@lucide/svelte/icons/mic";
    import {
        formatLength,
        interviewSort,
        lengthSeconds,
        type InterviewSortKey,
    } from "./interviewList";

    interface Props {
        interviews: InterviewData[];
        sort: Sort<InterviewSortKey>;
        onsort: (sort: Sort<InterviewSortKey>) => void;
    }

    let { interviews, sort, onsort }: Props = $props();

    const href = (interview: InterviewData) => localizeHref(`/interviews/${interview.slug}`);
</script>

<div class="data-table-scroll">
    <table class="data-table">
        <thead data-pagefind-ignore>
            <tr>
                <th><Loc cs="Foto" en="Photo" /></th>
                <SortableHeader
                    key="name"
                    label={{ cs: "Narátor", en: "Narrator" }}
                    {sort}
                    spec={interviewSort}
                    {onsort} />
                <th><Loc cs="Projekt a tazatelé" en="Project and interviewers" /></th>
                <SortableHeader
                    key="recorded"
                    label={{ cs: "Nahráno", en: "Recorded" }}
                    {sort}
                    spec={interviewSort}
                    {onsort} />
                <SortableHeader
                    key="length"
                    label={{ cs: "Délka", en: "Length" }}
                    numeric
                    {sort}
                    spec={interviewSort}
                    {onsort} />
                <SortableHeader
                    key="published"
                    label={{ cs: "Zveřejněno", en: "Published" }}
                    {sort}
                    spec={interviewSort}
                    {onsort} />
            </tr>
        </thead>
        <tbody>
            {#each interviews as interview (interview.slug)}
                {@const { narrator, interview: details } = interview}
                {@const length = lengthSeconds(interview)}
                {@const interviewers =
                    details.interviewers ?? (details.interviewer ? [details.interviewer] : [])}
                <tr class:unpublished={interview.status !== "published"}>
                    <td class="photo">
                        {#if narrator.photo}
                            <a href={href(interview)} tabindex="-1" aria-hidden="true">
                                <PersonImage
                                    image={narrator.photo}
                                    sepia={interview.status !== "published"}
                                    alt=""
                                    loading="lazy"
                                    decoding="async" />
                            </a>
                        {:else}
                            <NoValue />
                        {/if}
                    </td>
                    <td class="narrator">
                        <a href={href(interview)} class="name">{narrator.name}</a
                        >{#if isInterviewWip(interview)}<WipBadge />{/if}
                        {#if details.type === "questionnaire"}
                            <Capsule><Loc cs="dotazník" en="questionnaire" /></Capsule>
                        {/if}
                        <InterviewStatusCapsule status={interview.status} />
                    </td>
                    <td class="project">
                        {#if details.project}
                            {#if details.project.url}
                                <a href={localizeHref(details.project.url)}
                                    ><Loc text={details.project.name} /></a>
                            {:else}
                                <Loc text={details.project.name} />
                            {/if}
                        {:else}
                            <NoValue />
                        {/if}
                        {#if interviewers.length}
                            <span
                                class="interviewers"
                                title={loc({ cs: "Vedli rozhovor", en: "Interviewed by" })}>
                                <IconMic size="1em" />
                                {interviewers.map((person) => person.name).join(", ")}
                            </span>
                        {/if}
                    </td>
                    <td class="date">{formatPostDate(details.date)}</td>
                    <td class="length">
                        {#if length !== undefined}{formatLength(length)}{:else}<NoValue />{/if}
                    </td>
                    <td class="date">
                        {#if interview.status === "published" && details.publication_date}
                            {formatPostDate(details.publication_date)}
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

    .photo {
        width: 60px;
        min-width: 48px;
    }

    .photo a {
        display: block;
    }

    .photo :global(img) {
        display: block;
        width: 100%;
        height: auto;
        aspect-ratio: 3 / 4;
        object-fit: cover;
        border-radius: 4px;
    }

    .narrator {
        min-width: 8em;
    }

    .name {
        font-weight: 600;
    }

    /* The capsules go on their own line, below the name */
    .narrator :global(.capsule) {
        display: table;
        margin: 0.3em 0 0;
        padding: 0.1em 0.35em;
        font-size: 0.75em;
        line-height: 1.2;
    }

    .unpublished .name {
        color: var(--color-secondary);
    }

    .date,
    .length {
        white-space: nowrap;
    }

    .length {
        text-align: right;
        font-variant-numeric: tabular-nums;
    }

    .project {
        min-width: 8em;
    }

    .interviewers {
        display: block;
        margin-top: 0.2em;
        color: var(--color-text-muted);
        font-size: 0.85em;
    }

    .interviewers :global(.lucide-icon) {
        margin: 0 0.2em 0 0;
        vertical-align: -0.15em;
    }
</style>
