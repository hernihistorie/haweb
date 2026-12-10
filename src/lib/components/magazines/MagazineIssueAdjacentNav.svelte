<script lang="ts">
    import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";
    import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
    import { localizeHref } from "#lib/paraglide/runtime.js";
    import { issueLabel, type MagazineIssue } from "$src/lib/magdb";
    import Loc from "../Loc.svelte";

    type IssueLink = Pick<
        MagazineIssue,
        "id" | "current_magazine_name" | "calendar_id" | "issue_number" | "issue_title"
    >;

    /** Links to the previous and next issue of a magazine. Looks like PostAdjacentNav. */
    let {
        magazineId,
        previous,
        next,
        compact = false,
    }: {
        /** The magazine's slug, or its id if it has no slug */
        magazineId: string | number;
        previous?: IssueLink;
        next?: IssueLink;
        /** One line of small links, for the top of the page */
        compact?: boolean;
    } = $props();

    const href = (issue: IssueLink) =>
        localizeHref(`/magazines/catalog/${magazineId}/${issue.id}/`);
    const title = (issue: IssueLink) => `${issue.current_magazine_name} ${issueLabel(issue)}`;
</script>

{#if previous || next}
    <nav class="adjacent" class:compact data-pagefind-ignore>
        {#if previous}
            <a href={href(previous)} class="previous">
                <span class="label">
                    <ArrowLeftIcon size={18} />
                    {#if !compact}
                        <Loc cs="Předchozí číslo" en="Previous issue" />
                    {/if}
                </span>
                <span class="title">{title(previous)}</span>
            </a>
        {/if}
        {#if next}
            <a href={href(next)} class="next">
                <span class="label">
                    {#if !compact}
                        <Loc cs="Následující číslo" en="Next issue" />
                    {/if}
                    <ArrowRightIcon size={18} />
                </span>
                <span class="title">{title(next)}</span>
            </a>
        {/if}
    </nav>
{/if}

<style>
    .adjacent {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
        margin: 2em 0;
    }

    a {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 12px 16px;
        border: 2px solid var(--color-secondary-transparent);
        border-radius: 12px;
        color: var(--color-text);
        text-decoration: none;
    }

    a:hover {
        border-color: var(--color-secondary);
    }

    a:hover .title {
        text-decoration: underline;
        text-decoration-color: var(--color-secondary);
    }

    .next {
        grid-column: 2;
        text-align: right;
    }

    .next .label {
        justify-content: end;
    }

    .label {
        display: flex;
        align-items: center;
        gap: 4px;
        color: var(--color-primary);
        font-size: 0.85em;
    }

    .label :global(.lucide-icon) {
        margin-bottom: 0;
    }

    .title {
        font-weight: bold;
        line-height: 1.3;
    }

    .compact {
        margin: 0.5em 0;
        font-size: 0.9em;
    }

    .compact a {
        flex-direction: row;
        align-items: center;
        padding: 0;
        border: none;
    }

    .compact .next {
        flex-direction: row-reverse;
        justify-self: end;
    }

    .compact .title {
        font-weight: normal;
    }

    @media only screen and (max-width: 600px) {
        .adjacent:not(.compact) {
            grid-template-columns: minmax(0, 1fr);
        }

        .adjacent:not(.compact) .next {
            grid-column: 1;
            order: -1;
        }
    }
</style>
