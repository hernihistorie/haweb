<!-- Switches between the views of a list, kept in the `view` URL param -->
<script module lang="ts">
    import type { Component } from "svelte";
    import type { LocalizedString } from "$src/types";
    import IconLayoutGrid from "@lucide/svelte/icons/layout-grid";
    import IconLayoutList from "@lucide/svelte/icons/layout-list";
    import IconTable from "@lucide/svelte/icons/table";

    export type ViewOption<V extends string> = {
        value: V;
        label: LocalizedString;
        Icon: Component<{ size?: string }>;
    };

    export const GALLERY_VIEW: ViewOption<"gallery"> = {
        value: "gallery",
        label: { cs: "Galerie", en: "Gallery" },
        Icon: IconLayoutGrid,
    };

    export const LIST_VIEW: ViewOption<"list"> = {
        value: "list",
        label: { cs: "Seznam", en: "List" },
        Icon: IconLayoutList,
    };

    export const TABLE_VIEW: ViewOption<"table"> = {
        value: "table",
        label: { cs: "Tabulka", en: "Table" },
        Icon: IconTable,
    };
</script>

<script lang="ts" generics="V extends string">
    import type { ListParams } from "$src/lib/list/listParams.svelte";
    import { loc } from "$src/lib/loc";

    interface Props {
        list: ListParams;
        options: ViewOption<V>[];
        /** The current view */
        value: V;
        /** The view without a `view` URL param */
        defaultValue?: V;
    }

    let { list, options, value, defaultValue = options[0].value }: Props = $props();
</script>

<div class="view-toggle" role="group" aria-label={loc({ cs: "Zobrazení", en: "View" })}>
    {#each options as { value: option, label, Icon } (option)}
        <button
            class:active={value === option}
            aria-pressed={value === option}
            title={loc(label)}
            onclick={() => list.setView(option, defaultValue)}>
            <Icon size="1em" />
            <span>{loc(label)}</span>
        </button>
    {/each}
</div>

<style>
    .view-toggle {
        display: flex;
        margin-left: auto;
    }

    button {
        display: inline-flex;
        align-items: center;
        gap: 0.35em;
    }

    button + button {
        border-left: none;
    }

    @media (max-width: 600px) {
        .view-toggle {
            margin-left: 0;
        }
    }
</style>
