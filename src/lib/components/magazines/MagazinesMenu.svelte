<script lang="ts">
    import { localizeHref } from "$src/lib/paraglide/runtime";
    import Loc from "#lib/components/Loc.svelte";
    import BoldStable from "#lib/components/BoldStable.svelte";
    import ProjectMenu from "#lib/components/project/ProjectMenu.svelte";
    import { pathnameStartswith } from "$src/lib/util";
    import { projectMagazines } from "$src/routes/magazines/project";
</script>

<ProjectMenu project={projectMagazines}>
    <li>
        <a
            href={localizeHref("/magazines/catalog")}
            class:active={pathnameStartswith("/magazines/catalog")}
        >
            <BoldStable><Loc cs="Katalog" en="Catalog" /></BoldStable>
        </a>
    </li>
    <li>
        <a
            href={localizeHref("/magazines/miss-list")}
            class:active={pathnameStartswith("/magazines/miss-list")}
        >
            <BoldStable><Loc cs="Chybí nám" en="Miss List" /></BoldStable>
        </a>
    </li>
</ProjectMenu>
