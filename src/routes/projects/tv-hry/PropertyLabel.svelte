<script lang="ts">
    import type { TvPropertySummary } from "$src/data/tv-hry/games.server";
    import { propertyIcon } from "./icons";
    import RichText from "./RichText.svelte";
    import TvIcon from "./TvIcon.svelte";

    /** The name of a property as written in the spreadsheet, with its icon */
    let { property }: { property: Pick<TvPropertySummary, "slug" | "label"> } = $props();
</script>

<span class="property-label">
    <TvIcon icon={propertyIcon(property.slug)} />
    <span><RichText text={property.label} /></span>
</span>

<style>
    /* The icon keeps to the first line of a name which wraps */
    .property-label {
        display: grid;
        grid-template-columns: 1.5em minmax(0, 1fr);
        align-items: baseline;
    }

    /*
     * Overrides the global icon alignment, which doesn't suit Barlow's low-set letters.
     * Baseline-aligned, an icon's bottom sits on the baseline, so it's moved slightly below.
     */
    .property-label :global(.lucide-icon) {
        position: relative;
        top: 0.15em;
        margin: 0;
        color: var(--color-text-muted);
    }
</style>
