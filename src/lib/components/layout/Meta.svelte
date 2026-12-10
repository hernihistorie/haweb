<script lang="ts">
    import type { LocalizedString } from "$src/types";
    import { loc } from "#lib/loc.js";
    import { getLocale } from "#lib/paraglide/runtime.js";
    import MetaDescription from "./MetaDescription.svelte";

    interface Props {
        title?: string | LocalizedString;
        /**
         * The part of the website that contains the page, such as a project.  The browser title
         * shows it after the title of the page.
         */
        section?: LocalizedString;
        /** See MetaDescription.svelte */
        description?: string | LocalizedString;
        noindex?: boolean;
    }

    let { title = "", section, description, noindex = false }: Props = $props();

    let localizedTitle = $derived(loc(title));

    let localizedSuffix = $derived(
        getLocale() === "en" ? "Czechoslovak Game Archive" : "Herní archiv",
    );

    let fullTitle = $derived(
        [section ? `${localizedTitle} – ${loc(section)}` : localizedTitle, localizedSuffix]
            .filter(Boolean)
            .join(" - "),
    );
</script>

<svelte:head>
    <title>{fullTitle}</title>
    {#if localizedTitle}
        <!-- The search page boosts results whose own title matches the search.  Pagefind
             does not search filters, so the words of the title do not count twice. -->
        <meta data-pagefind-filter="own_title[content]" content={localizedTitle} />
    {/if}
    <link
        rel="alternate"
        type="application/atom+xml"
        title={getLocale() === "en" ? "Czechoslovak Game Archive - Blog" : "Herní archiv - Blog"}
        href={getLocale() === "en" ? "/en/feed.xml" : "/feed.xml"} />
    {#if noindex}
        <meta name="robots" content="noindex" />
    {/if}
</svelte:head>

{#if description}
    <MetaDescription {description} />
{/if}
