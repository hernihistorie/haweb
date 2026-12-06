<!-- Chooses the sort of a list, kept in the `sort` URL param -->
<script lang="ts" generics="K extends string">
    import type { ListParams } from "$src/lib/list/listParams.svelte";
    import type { SortSpec } from "$src/lib/list/sort";
    import { loc } from "$src/lib/loc";
    import type { LocalizedString } from "$src/types";

    interface Props {
        list: ListParams;
        spec: SortSpec<K>;
        /** Sorts as formatted by the spec, e.g. "-year" */
        options: { value: string; label: LocalizedString }[];
    }

    let { list, spec, options }: Props = $props();
</script>

<select
    aria-label={loc({ cs: "Řazení", en: "Sort by" })}
    value={spec.format(list.sort(spec))}
    onchange={(e) => list.setSort(spec, spec.parse(e.currentTarget.value))}>
    {#each options as option (option.value)}
        <option value={option.value}>{loc(option.label)}</option>
    {/each}
</select>
