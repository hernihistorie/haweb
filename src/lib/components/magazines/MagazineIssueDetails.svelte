<script lang="ts">
    import IconBuilding2 from "@lucide/svelte/icons/building-2";
    import IconBookOpenText from "@lucide/svelte/icons/book-open-text";
    import IconCalendar from "@lucide/svelte/icons/calendar";
    import IconNotebookText from "@lucide/svelte/icons/notebook-text";
    import IconBookCopy from "@lucide/svelte/icons/book-copy";
    import IconAsterisk from "@lucide/svelte/icons/asterisk";
    import Tooltip from "sv-tooltip";
    import { czechPlural, englishPlural, loc } from "$src/lib/loc";
    import type { MagazineIssue } from "$src/lib/magdb";
    import {
        formatPartialDate,
        parsePartialDate,
        parseCalendarId,
        isPartialDateDifferentOrMorePrecise,
    } from "$src/lib/datetime";
    import Loc from "../Loc.svelte";
    import Arrow from "../Arrow.svelte";

    /** The date, publisher, page count, versions, note and scan link of an issue */
    const {
        issue,
        issueScanTemplate,
        inline = false,
    }: {
        issue: MagazineIssue;
        issueScanTemplate: string | null;
        /** Show the details in one line that wraps, not in a column */
        inline?: boolean;
    } = $props();

    const publishedDate = $derived(
        parsePartialDate(issue.published_day, issue.published_month, issue.published_year),
    );
    const calendarDate = $derived(parseCalendarId(issue.calendar_id));
    const scanUrl = $derived(
        issue.scan_url ??
            (issueScanTemplate
                ? issueScanTemplate
                      .replace("%Y", issue.published_year?.toString() ?? "")
                      .replace("%M", issue.published_month?.toString().padStart(2, "0") ?? "")
                      .replace("%N", issue.issue_number?.toString() ?? "")
                : null),
    );
</script>

<div class="details" class:inline>
    <div>
        <IconCalendar size="1em" class="text-secondary" />
        <date>
            {#if calendarDate}
                {formatPartialDate(calendarDate)}
                {#if publishedDate && isPartialDateDifferentOrMorePrecise(calendarDate, publishedDate)}
                    <Tooltip
                        tip={`${loc({ cs: "datum vydání", en: "publication date" })}: ${formatPartialDate(publishedDate)}`}
                        top>
                        <IconAsterisk size="1em" class="text-secondary" />
                    </Tooltip>
                {/if}
            {:else if publishedDate}
                {formatPartialDate(publishedDate)}
            {:else}
                <small class="text-secondary"
                    ><Loc cs="datum vydání neznámé" en="publication date unknown" /></small>
            {/if}
        </date>
    </div>
    {#if issue.issuer}
        <div>
            <IconBuilding2 size="1em" class="text-secondary" />
            <Loc cs={issue.issuer} en={issue.issuer} />
        </div>
    {/if}
    {#if issue.page_count}
        <div>
            <IconBookOpenText size="1em" class="text-secondary" />
            <Loc
                cs={`${issue.page_count} ${czechPlural(issue.page_count, "strana", "strany", "stran")}`}
                en={`${issue.page_count} ${englishPlural(issue.page_count, "page", "pages")}`} />
        </div>
    {/if}
    {#if issue.versions.length > 1}
        <div>
            <IconBookCopy size="1em" class="text-secondary" />
            <Loc cs={`${issue.versions.length} verze`} en={`${issue.versions.length} versions`} />
        </div>
    {/if}
    {#if issue.note}
        <div>
            <IconNotebookText size="1em" class="text-secondary" />
            <span class="text-secondary"><Loc cs="Poznámka" en="Note" />:</span><br />
            {issue.note}
        </div>
    {/if}
    {#if scanUrl}
        <Arrow href={scanUrl} small><Loc cs="Otevřít sken" en="Open scan" /></Arrow>
    {/if}
</div>

<style>
    .details {
        display: flex;
        flex-direction: column;
        gap: 0.2em;
    }
    .details.inline {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 0.3em 1.5em;
    }
    .details div {
        font-size: 0.9em;
    }
    .details :global(.lucide-icon) {
        margin-right: 0.2em;
    }
</style>
