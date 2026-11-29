<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import ProjectMenu from "#lib/components/project/ProjectMenu.svelte";
    import { localizeHref } from "$src/lib/paraglide/runtime";
    import { pathnameStartswith } from "$src/lib/util";
    import {
        COMPARISON,
        COMPARISON_PATH,
        GAMES,
        GAMES_PATH,
        SECTIONS,
        TV_GAMES_PATH,
        type Section,
    } from "./paths";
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
            <Loc text={GAMES} />
        </a>
    </li>
    <li>
        <a
            href={localizeHref(`${COMPARISON_PATH}/`)}
            class:active={pathnameStartswith(COMPARISON_PATH)}>
            <Loc text={COMPARISON} />
        </a>
    </li>
</ProjectMenu>
