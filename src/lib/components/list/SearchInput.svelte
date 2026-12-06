<!-- The search of a list, kept in the `q` URL param -->
<script lang="ts">
    import type { ListParams } from "$src/lib/list/listParams.svelte";
    import { loc } from "$src/lib/loc";
    import type { LocalizedString } from "$src/types";

    interface Props {
        list: ListParams;
        placeholder: LocalizedString;
        /** What's searched, e.g. "Search maps" */
        label: LocalizedString;
    }

    let { list, placeholder, label }: Props = $props();
</script>

<input
    type="search"
    placeholder={loc(placeholder)}
    aria-label={loc(label)}
    bind:value={list.query}
    oninput={list.updateQuery} />

<style>
    input {
        flex: 1 1 16em;
        min-width: 0;
    }
</style>
