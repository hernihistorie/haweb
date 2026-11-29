<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import BoldStable from "#lib/components/BoldStable.svelte";
    import ProjectMenu from "#lib/components/project/ProjectMenu.svelte";
    import { localizeHref } from "$src/lib/paraglide/runtime";
    import { pathnameStartswith } from "$src/lib/util";
    import { GAMES, GAMES_PATH, SECTIONS, TV_GAMES_PATH, type Section } from "./paths";
    import { projectTvGames } from "./project";

    // The pages of families and properties belong to the games too
    const isActive = $derived(
        (Object.keys(SECTIONS) as Section[]).some((section) =>
            pathnameStartswith(`${TV_GAMES_PATH}/${section}`),
        ),
    );
</script>

<ProjectMenu project={projectTvGames}>
    <li>
        <a href={localizeHref(`${GAMES_PATH}/`)} class:active={isActive}>
            <BoldStable><Loc text={GAMES} /></BoldStable>
        </a>
    </li>
</ProjectMenu>
