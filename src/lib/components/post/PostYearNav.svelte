<script lang="ts">
    import PipeList from "$src/lib/components/PipeList.svelte";
    import Loc from "$src/lib/components/Loc.svelte";
    import BoldStable from "$src/lib/components/BoldStable.svelte";
    import { localizeHref } from "$src/lib/paraglide/runtime";
    import { postKindHref } from "$src/lib/posts";
    import type { PostKind } from "$src/types";

    let {
        kind,
        years,
        activeYear,
    }: { kind: PostKind; years: number[]; activeYear: number | null } = $props();
</script>

<nav>
    <PipeList>
        <li class:active={activeYear === null}>
            <a href={localizeHref(postKindHref(kind))}>
                <BoldStable><Loc cs="Nejnovější" en="Latest" /></BoldStable>
            </a>
        </li>
        {#each years as year (year)}
            <li class:active={activeYear === year}>
                <a href={localizeHref(`${postKindHref(kind)}/${year}`)}>
                    <BoldStable>{year}</BoldStable>
                </a>
            </li>
        {/each}
    </PipeList>
</nav>

<style>
    nav {
        margin-top: 1em;
        margin-bottom: 1em;
    }
</style>
