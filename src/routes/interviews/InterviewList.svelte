<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import InterviewBox from "#lib/components/interviews/InterviewBox.svelte";
    import ListSummary from "#lib/components/list/ListSummary.svelte";
    import ListToolbar from "#lib/components/list/ListToolbar.svelte";
    import SearchInput from "#lib/components/list/SearchInput.svelte";
    import SortSelect from "#lib/components/list/SortSelect.svelte";
    import ViewToggle, { LIST_VIEW, TABLE_VIEW } from "#lib/components/list/ViewToggle.svelte";
    import { ListParams } from "$src/lib/list/listParams.svelte";
    import { matchesSearch, searchText } from "$src/lib/list/search";
    import { loc } from "$src/lib/loc";
    import type { InterviewData, LocalizedString } from "$src/types";
    import InterviewTable from "./InterviewTable.svelte";
    import { compareInterviews, interviewCountLabel, interviewSort } from "./interviewList";

    let { interviews }: { interviews: InterviewData[] } = $props();

    const list = new ListParams();

    const viewOptions = [LIST_VIEW, TABLE_VIEW];
    const view = $derived(list.view(viewOptions.map((option) => option.value)));
    const sort = $derived(list.sort(interviewSort));

    /** Both languages, so that either finds the interview */
    const searchIndex = $derived(
        new Map(
            interviews.map((interview) => {
                const { narrator, title, interview: details } = interview;
                const bilingual = (text?: LocalizedString) =>
                    typeof text === "string" ? [text] : Object.values(text ?? {});
                return [
                    interview,
                    searchText([
                        narrator.name,
                        ...bilingual(title),
                        ...bilingual(narrator.bio),
                        ...bilingual(details.project?.name),
                    ]),
                ];
            }),
        ),
    );

    const filteredInterviews = $derived(
        interviews
            .filter((interview) => matchesSearch(searchIndex.get(interview)!, list.terms))
            .sort((a, b) => compareInterviews(a, b, sort)),
    );

    /** The list view splits them in two */
    const sections: { heading: LocalizedString; interviews: InterviewData[] }[] = $derived([
        {
            heading: { cs: "Veřejné rozhovory", en: "Public interviews" },
            interviews: filteredInterviews.filter((interview) => interview.status === "published"),
        },
        {
            heading: {
                cs: "Nepřepsané a neveřejné rozhovory",
                en: "Untranscribed and unpublished interviews",
            },
            interviews: filteredInterviews.filter((interview) => interview.status !== "published"),
        },
    ]);

    const sortOptions = [
        { value: "-published", label: { cs: "Nejnověji zveřejněné", en: "Recently published" } },
        { value: "published", label: { cs: "Nejdříve zveřejněné", en: "First published" } },
        { value: "-recorded", label: { cs: "Nejnověji nahrané", en: "Recently recorded" } },
        { value: "recorded", label: { cs: "Nejdříve nahrané", en: "First recorded" } },
        { value: "-length", label: { cs: "Nejdelší", en: "Longest" } },
        { value: "length", label: { cs: "Nejkratší", en: "Shortest" } },
        { value: "name", label: { cs: "Narátor A–Z", en: "Narrator A–Z" } },
        { value: "-name", label: { cs: "Narátor Z–A", en: "Narrator Z–A" } },
    ];
</script>

<section id="interviews" class="interview-list">
    <ListToolbar>
        <SearchInput
            {list}
            placeholder={{ cs: "Hledat…", en: "Search…" }}
            label={{ cs: "Hledat rozhovory", en: "Search interviews" }} />

        <SortSelect {list} spec={interviewSort} options={sortOptions} />

        <ViewToggle {list} options={viewOptions} value={view} />
    </ListToolbar>

    <ListSummary>
        {#if filteredInterviews.length === 0}
            <Loc cs="Žádné rozhovory neodpovídají hledání." en="No interviews match the search." />
        {:else if filteredInterviews.length < interviews.length}
            {loc(interviewCountLabel(filteredInterviews.length))}
            <Loc cs="z" en="of" />
            {interviews.length}
        {:else}
            {loc(interviewCountLabel(interviews.length))}
        {/if}
    </ListSummary>

    {#if view === "table"}
        {#if filteredInterviews.length}
            <InterviewTable
                interviews={filteredInterviews}
                {sort}
                onsort={(sort) => list.setSort(interviewSort, sort)} />
        {/if}
    {:else}
        {#each sections.filter((section) => section.interviews.length) as section, i (section.heading)}
            {#if i > 0}<hr />{/if}
            <h3><Loc text={section.heading} /></h3>
            {#each section.interviews as data (data.slug)}
                <InterviewBox {data} />
            {/each}
        {/each}
    {/if}
</section>

<style>
    .interview-list {
        scroll-margin-top: 1em;
    }
</style>
