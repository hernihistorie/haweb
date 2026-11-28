<script lang="ts">
    import Arrow from "#lib/components/Arrow.svelte";
    import Loc from "#lib/components/Loc.svelte";
    import Notice from "#lib/components/Notice.svelte";
    import PageLang from "#lib/components/PageLang.svelte";
    import ProjectPage from "#lib/components/project/ProjectPage.svelte";
    import { GAMES_PATH } from "./paths";
    import { projectTvGames } from "./project";
    import TvGamesMenu from "./TvGamesMenu.svelte";

    const { data } = $props();
</script>

<TvGamesMenu />

<ProjectPage project={projectTvGames}>
    <PageLang cs />
    <Notice>
        <p><Loc cs="Pracovní verze" en="Draft" /></p>
    </Notice>
    <p>
        <strong><Loc cs="Název projektu" en="Project name" /></strong>:
        <Loc text={projectTvGames.name} />
    </p>
    <p>
        <strong><Loc cs="Jména zpracovatelů" en="Names of the involved archivists" /></strong>:
        Vojtěch Straka, Jiří Bernášek
    </p>
    <hr />
    <p>TODO</p>
    <p>
        <Arrow href={`${GAMES_PATH}/`}>{data.gamesTitle}</Arrow>
    </p>
</ProjectPage>
