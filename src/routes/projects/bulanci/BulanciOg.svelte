<script lang="ts">
    import type { LocalizedString } from "$src/types";
    import { loc } from "#lib/loc.js";
    import { getLocale } from "#lib/paraglide/runtime.js";
    import { absoluteUrl } from "#lib/site.js";
    import MetaDescription from "#lib/components/layout/MetaDescription.svelte";
    import { projectBulanci } from "./project";

    interface Props {
        title: LocalizedString;
        description: LocalizedString;
        /** Site-relative; the project's miniature when the page has nothing of its own */
        image?: string;
        type?: "website" | "profile";
    }

    let { title, description, image, type = "website" }: Props = $props();

    const shownImage = $derived(image ?? projectBulanci.image?.img.src);
</script>

<svelte:head>
    <meta property="og:title" content={loc(title)} />
    <meta property="og:type" content={type} />
    {#if shownImage}
        <!-- Absolute for other sites, relative for the search results shown here -->
        <meta
            property="og:image"
            content={absoluteUrl(shownImage)}
            data-image={shownImage}
            data-pagefind-filter="image[data-image]" />
    {/if}
    <meta property="og:locale" content={getLocale()} />
</svelte:head>

<MetaDescription {description} />
