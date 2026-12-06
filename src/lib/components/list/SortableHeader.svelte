<!-- A table column header which sorts the table by its key when clicked -->
<script lang="ts" generics="K extends string">
    import InfoTip from "#lib/components/InfoTip.svelte";
    import { loc } from "$src/lib/loc";
    import type { Sort, SortSpec } from "$src/lib/list/sort";
    import type { LocalizedString } from "$src/types";
    import IconArrowDown from "@lucide/svelte/icons/arrow-down";
    import IconArrowUp from "@lucide/svelte/icons/arrow-up";

    interface Props {
        key: K;
        label: LocalizedString;
        /** An explanation of the column, in a tooltip */
        hint?: LocalizedString;
        /** Aligned to the right, for a column of numbers */
        numeric?: boolean;
        sort: Sort<K>;
        spec: SortSpec<K>;
        onsort: (sort: Sort<K>) => void;
    }

    let { key, label, hint, numeric = false, sort, spec, onsort }: Props = $props();

    const sorted = $derived(sort.key === key);
    const toggle = () => onsort(spec.toggle(sort, key));
</script>

{#snippet arrow()}
    {#if sorted}
        {#if sort.desc}<IconArrowDown size="1em" />{:else}<IconArrowUp size="1em" />{/if}
    {/if}
{/snippet}

<th class:numeric aria-sort={sorted ? (sort.desc ? "descending" : "ascending") : undefined}>
    <!--
        A hint goes between the label and the arrow. It's a button of its own, so the arrow
        becomes another one that sorts too, hidden from assistive technology (see aria-sort).
    -->
    <button class="link sort" onclick={toggle}>
        {loc(label)}
        {#if !hint}{@render arrow()}{/if}
    </button>
    {#if hint}
        <InfoTip text={hint} />
        {#if sorted}
            <button class="link sort" tabindex="-1" aria-hidden="true" onclick={toggle}
                >{@render arrow()}</button>
        {/if}
    {/if}
</th>

<style>
    .numeric {
        text-align: right;
    }

    .sort {
        display: inline-flex;
        align-items: center;
        gap: 0.2em;
        font-weight: inherit;
        color: inherit;
    }
</style>
