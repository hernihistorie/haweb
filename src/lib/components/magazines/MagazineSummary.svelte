<script lang="ts">
    import type {
        ColophonName,
        MagazineColophons,
    } from "$src/data/magazineTranscriptions/model/colophon";
    import { czechPlural, englishPlural } from "$src/lib/loc";
    import { summarizeMagazine } from "$src/lib/magazineSummary";
    import type { MagazineIssue, MagazinePeriodicity } from "$src/lib/magdb";
    import Loc from "../Loc.svelte";
    import MagazineIssueVersionNameSuffix from "./MagazineIssueVersionNameSuffix.svelte";
    import Price from "./Price.svelte";
    import IconArchive from "@lucide/svelte/icons/archive";
    import IconBanknote from "@lucide/svelte/icons/banknote";
    import IconBookOpenText from "@lucide/svelte/icons/book-open-text";
    import IconBuilding2 from "@lucide/svelte/icons/building-2";
    import IconCalendar from "@lucide/svelte/icons/calendar";
    import IconDisc3 from "@lucide/svelte/icons/disc-3";
    import IconNewspaper from "@lucide/svelte/icons/newspaper";
    import IconUserPen from "@lucide/svelte/icons/user-pen";

    /** Facts about a magazine: from MagDB, and from the colophons in the transcriptions */
    const {
        issues,
        colophons,
    }: {
        /** All issues of the magazine, in catalog order */
        issues: MagazineIssue[];
        colophons: MagazineColophons | null;
    } = $props();

    const summary = $derived(summarizeMagazine(issues));

    const PERIODICITY_NAMES: Record<MagazinePeriodicity, { cs: string; en: string }> = {
        w: { cs: "týdeník", en: "weekly" },
        bw: { cs: "čtrnáctideník", en: "biweekly" },
        m: { cs: "měsíčník", en: "monthly" },
        bm: { cs: "dvouměsíčník", en: "bimonthly" },
        q: { cs: "čtvrtletník", en: "quarterly" },
        a: { cs: "ročenka", en: "annual" },
        np: { cs: "neperiodický", en: "non-periodical" },
    };

    function years(first: number | null, last: number | null): string {
        if (first === null || last === null) return "";
        return first === last ? String(first) : `${first}–${last}`;
    }

    const issueCount = $derived({
        cs: `${summary.issueCount} ${czechPlural(summary.issueCount, "číslo", "čísla", "čísel")}`,
        en: `${summary.issueCount} ${englishPlural(summary.issueCount, "issue", "issues")}`,
    });
    const specialIssues = $derived({
        cs: `z toho ${summary.specialIssueCount} ${czechPlural(summary.specialIssueCount, "speciál", "speciály", "speciálů")}`,
        en: `${summary.specialIssueCount} of them special`,
    });
    const have = $derived.by(() => {
        const { haveCount, issueCount } = summary;
        if (haveCount === null) return null;
        if (haveCount === issueCount && issueCount > 1) {
            return { cs: `máme všech ${issueCount} čísel`, en: `we have all ${issueCount} issues` };
        }
        return {
            cs: `máme ${haveCount} z ${issueCount} ${issueCount === 1 ? "čísla" : "čísel"}`,
            en: `we have ${haveCount} of ${issueCount} ${englishPlural(issueCount, "issue", "issues")}`,
        };
    });
</script>

{#snippet names(list: ColophonName[])}
    {#each list as { name, ranges }, i}
        {#if i > 0}<span class="separator">·</span>{/if}
        <span class="nowrap">{name} ({ranges.join(", ")})</span>
    {/each}
{/snippet}

<section class="summary">
    <p class="facts">
        <span>
            <IconCalendar size="1em" class="text-secondary" />
            {#if summary.firstYear !== null}
                {years(summary.firstYear, summary.lastYear)}<span class="separator">·</span>
            {/if}
            <Loc text={issueCount} />{#if summary.specialIssueCount > 0},
                <Loc text={specialIssues} />{/if}
            {#if summary.periodicity}
                <span class="separator">·</span><Loc
                    text={PERIODICITY_NAMES[summary.periodicity]} />
            {/if}
        </span>

        {#if summary.pageCount}
            <span class="nowrap">
                <IconBookOpenText size="1em" class="text-secondary" />
                {#if summary.pageCount.min === summary.pageCount.max}
                    {summary.pageCount.min}
                {:else}
                    {summary.pageCount.min}–{summary.pageCount.max}
                {/if}
                <Loc
                    cs={czechPlural(summary.pageCount.max, "strana", "strany", "stran")}
                    en={englishPlural(summary.pageCount.max, "page", "pages")} />
            </span>
        {/if}

        {#if summary.prices}
            {@const { first, last } = summary.prices}
            <span class="nowrap">
                <IconBanknote size="1em" class="text-secondary" />
                <Price price={first.price} />{#if first.year !== null}&nbsp;({first.year}){/if}
                {#if first !== last}
                    <Loc cs="až" en="to" />
                    <Price price={last.price} />{#if last.year !== null}&nbsp;({last.year}){/if}
                {/if}
            </span>
        {/if}

        {#if summary.editions.length}
            <span class="nowrap">
                <IconDisc3 size="1em" class="text-secondary" />
                {#each summary.editions as edition, i}
                    {#if i > 0}<span class="separator">·</span>{/if}
                    <MagazineIssueVersionNameSuffix nameSuffix={edition} />
                {/each}
            </span>
        {/if}

        {#if have}
            <span class="nowrap">
                <IconArchive size="1em" class="text-secondary" />
                <Loc text={have} />
            </span>
        {/if}
    </p>

    {#if summary.issuers.length}
        <p class="hanging">
            <IconBuilding2 size="1em" class="text-secondary" />
            <span>
                <span class="label">
                    {#if summary.issuers.length > 1}
                        <Loc cs="Vydavatelé:" en="Publishers:" />
                    {:else}
                        <Loc cs="Vydavatel:" en="Publisher:" />
                    {/if}
                </span>
                {#each summary.issuers as issuer, i}
                    {#if i > 0}<span class="separator">→</span>{/if}
                    <span class="nowrap">
                        {issuer.name}
                        {#if issuer.firstYear !== null}
                            ({years(issuer.firstYear, issuer.lastYear)})
                        {/if}
                    </span>
                {/each}
            </span>
        </p>
    {/if}

    {#if colophons}
        {#if colophons.editorsInChief.length}
            <p class="hanging">
                <IconUserPen size="1em" class="text-secondary" />
                <span>
                    <span class="label">
                        {#if colophons.editorsInChief.length > 1}
                            <Loc
                                cs="Šéfredaktoři podle tiráží:"
                                en="Editors-in-chief per the colophons:" />
                        {:else}
                            <Loc
                                cs="Šéfredaktor podle tiráží:"
                                en="Editor-in-chief per the colophons:" />
                        {/if}
                    </span>
                    {@render names(colophons.editorsInChief)}
                </span>
            </p>
        {/if}
        {#if colophons.publishers.length || colophons.issns.length}
            <p class="hanging">
                <IconNewspaper size="1em" class="text-secondary" />
                <span>
                    {#if colophons.publishers.length}
                        <span class="label">
                            {#if colophons.publishers.length > 1}
                                <Loc
                                    cs="Vydavatelé podle tiráží:"
                                    en="Publishers per the colophons:" />
                            {:else}
                                <Loc
                                    cs="Vydavatel podle tiráží:"
                                    en="Publisher per the colophons:" />
                            {/if}
                        </span>
                    {/if}
                    {@render names(colophons.publishers)}
                    {#if colophons.issns.length}
                        {#if colophons.publishers.length}<span class="separator">·</span>{/if}
                        <span class="nowrap">ISSN {colophons.issns.join(", ")}</span>
                    {/if}
                </span>
            </p>
        {/if}
        <p class="note">
            <Loc
                cs={`Údaje z tiráží jsou strojově vyčtené z přepisů ${colophons.issueCount} ${czechPlural(colophons.issueCount, "čísla", "čísel", "čísel")} a mohou obsahovat chyby.`}
                en={`The colophon data is machine-read from the transcriptions of ${colophons.issueCount} ${englishPlural(colophons.issueCount, "issue", "issues")} and can contain errors.`} />
        </p>
    {/if}
</section>

<style>
    .summary {
        margin: 1.5em 0;
    }

    .facts {
        display: flex;
        flex-wrap: wrap;
        gap: 0.3em 1.6em;
    }

    .facts :global(.lucide-icon) {
        margin-right: 0.2em;
    }

    /* The icon stays in its column, so that the wrapped lines align with the first line */
    .hanging {
        display: grid;
        grid-template-columns: auto 1fr;
        column-gap: 0.45em;
    }

    .hanging > :global(.lucide-icon) {
        margin: calc((1lh - 1em) / 2) 0 0;
    }

    .label {
        color: var(--color-text-muted);
    }

    .separator {
        color: var(--color-secondary);
        margin: 0 0.35em;
    }

    .nowrap {
        white-space: nowrap;
    }

    .note {
        font-size: 0.85em;
        color: var(--color-text-muted);
        margin-top: -0.4em;
    }
</style>
