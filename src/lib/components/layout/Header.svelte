<script lang="ts">
    import SiteNav from "./SiteNav.svelte";
    import { getLocale, localizeHref } from "#lib/paraglide/runtime.js";
    import { page } from "$app/state";
    import { loc } from "$src/lib/loc";
    import type { Project } from "$src/types";

    interface Props {
        /** Projects in the projects submenu */
        menuProjects: (Pick<Project, "name" | "url"> & { wip: boolean })[];
    }

    let { menuProjects }: Props = $props();
</script>

<header data-pagefind-ignore>
    <div class="logo">
        <a href={localizeHref("/")}>
            <img
                src={getLocale() == "cs"
                    ? "/ico/logo_herni_archiv.svg"
                    : "/ico/logo_czechoslovak_game_archive.svg"}
                alt={loc({ cs: "Herní archiv", en: "Czechoslovak Game Archive" })}
                height="62" />
        </a>
        {#if page.url.hostname === "localhost" || page.url.hostname === "127.0.0.1"}
            <div class="localhost">LOCALHOST</div>
        {/if}
    </div>
    <SiteNav {menuProjects} />
</header>

<style>
    header {
        max-width: var(--max-width);
        margin: auto;
        margin-bottom: 64px;
        padding: 0 16px 0 16px;

        display: flex;
        justify-content: space-between;
        align-content: middle;
    }

    .logo {
        display: flex;
        align-items: center;
        gap: 16px;
        position: relative;
    }

    .localhost {
        color: var(--color-secondary);
        font-weight: bold;
        position: absolute;
        left: 240px;
    }
</style>
