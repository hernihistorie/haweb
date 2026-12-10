<script lang="ts">
    import { localizeHref } from "#lib/paraglide/runtime.js";
    import type { MagazineIssue } from "$src/lib/magdb";
    import Box from "../Box.svelte";
    import MagazineIssueDetails from "./MagazineIssueDetails.svelte";
    import MagazineIssueVersionBox from "./MagazineIssueVersionBox.svelte";
    const {
        magazineId,
        issue,
        issueScanTemplate,
    }: {
        /** The magazine's slug, or its id if it has no slug */
        magazineId: string | number;
        issue: MagazineIssue;
        issueScanTemplate: string | null;
    } = $props();
</script>

<Box>
    <div class="issue" id={"issue-" + issue.id}>
        <div class="name-date">
            <h4>
                <a
                    class="plain"
                    href={localizeHref(`/magazines/catalog/${magazineId}/${issue.id}/`)}>
                    {issue.current_magazine_name}
                    {#if issue.issue_number}
                        #{issue.issue_number}
                    {/if}
                    {#if issue.issue_title}
                        - {issue.issue_title}
                    {/if}
                </a>
            </h4>
            <MagazineIssueDetails {issue} {issueScanTemplate} />
        </div>
        <div class="versions">
            {#if issue.versions && issue.versions.length > 0}
                <ul class="unstyled">
                    {#each issue.versions as version}
                        <li>
                            <MagazineIssueVersionBox {version} sole={issue.versions.length === 1} />
                        </li>
                    {/each}
                </ul>
            {/if}
        </div>
    </div>
</Box>

<style>
    h4 {
        margin-bottom: 0.1em;
    }

    .name-date {
        display: flex;
        flex-direction: column;
        gap: 0.2em;
    }

    .issue {
        display: grid;
        grid-template-columns: 3.75fr 10fr;
        gap: 0.1em;
    }

    @media (max-width: 800px) {
        .issue {
            grid-template-columns: 1fr;
        }
    }
</style>
