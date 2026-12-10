<script lang="ts">
    import type { CatalogMagazine, MagazineInfo, MissListMagazine } from "$src/lib/magdb";
    import { MAGDB_ORIGIN, magazinePath } from "$src/lib/magdb";
    import { localizeHref } from "$src/lib/paraglide/runtime";
    import LogoBlock from "../LogoBlock.svelte";

    const {
        magazine,
        ...restProps
    }: {
        magazine: CatalogMagazine | MagazineInfo | MissListMagazine;
    } = $props();
</script>

<LogoBlock
    entity={magazine}
    href={localizeHref(magazinePath(magazine.slug ?? magazine.id))}
    origin={MAGDB_ORIGIN}
    {...restProps} />
