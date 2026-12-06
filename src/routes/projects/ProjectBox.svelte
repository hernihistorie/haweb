<script lang="ts">
    import ThinBox from "#lib/components/ThinBox.svelte";
    import Loc from "#lib/components/Loc.svelte";
    import WipBadge from "#lib/components/project/WipBadge.svelte";
    import { isProjectWip } from "#lib/projects.js";
    import type { Project } from "$src/types";

    interface Props {
        project: Project;
        /** Passed through to ThinBox's `project` prop */
        full?: boolean;
        /** Shown on its own (e.g. in a post) rather than in ProjectBoxes' grid */
        standalone?: boolean;
        showDescription?: boolean;
    }

    let { project, full = false, standalone = true, showDescription = true }: Props = $props();
</script>

<ThinBox project={full} href={project.url} img={project.image} show_arrow={false} {standalone}>
    {#snippet heading()}
        <Loc text={project.name} />{#if isProjectWip(project)}<WipBadge />{/if}
    {/snippet}
    {#if project.description && showDescription}
        <p><Loc text={project.description} /></p>
    {/if}
</ThinBox>
