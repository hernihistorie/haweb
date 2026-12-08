<script lang="ts">
    import { localizeHref } from "$src/lib/paraglide/runtime";
    import { loc } from "#lib/loc.js";
    import IconSearch from "@lucide/svelte/icons/search";

    let label = $derived(loc({ cs: "Hledat", en: "Search" }));
</script>

<a href={localizeHref("/search")} aria-label={label} title={label}>
    <IconSearch class="icon" aria-hidden="true" />
</a>

<style>
    a {
        color: var(--color-text);
        display: block;
        margin-top: 0.2em;
    }
    a :global(.lucide-icon) {
        vertical-align: top;
    }
</style>
