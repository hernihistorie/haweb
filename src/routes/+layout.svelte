<script lang="ts">
    import { baseLocale, locales, localizeHref } from "#lib/paraglide/runtime.js";
    import { absoluteUrl } from "$src/lib/site";
    import Meta from "$src/lib/components/layout/Meta.svelte";
    import Header from "$src/lib/components/layout/Header.svelte";
    import Footer from "$src/lib/components/layout/Footer.svelte";
    import "../app.css";
    import { setLocale } from "#lib/paraglide/runtime.js";
    import { page } from "$app/state";
    import { dev } from "$app/env";
    import UnreleasedNotice from "$src/lib/components/layout/UnreleasedNotice.svelte";
    import { onMount } from "svelte";
    import { afterNavigate, invalidate } from "$app/navigation";
    import { MAGDB_ORIGIN } from "$src/lib/magdb";
    import NavigatingIndicator from "$src/lib/components/layout/NavigatingIndicator.svelte";
    import type { LayoutProps } from "./$types";

    let { data, children }: LayoutProps = $props();

    if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        const url_lang = url.searchParams.get("lang");
        if (url_lang) {
            console.log("setting language to", url_lang, "due to lang url param");
            setLocale(url_lang);
        }
    }

    // Pick up fresh remote data after hydration
    onMount(() => {
        invalidate((url) => url.origin === MAGDB_ORIGIN);
    });

    // count.js counts the first page itself; this counts SvelteKit's client-side navigations.
    // referrer: "" stops every later page from being credited to the original outside referrer.
    afterNavigate(({ type }) => {
        if (type !== "enter") window.goatcounter?.count?.({ referrer: "" });
    });

    // The query string on most pages only changes how the page shows its content.  Search
    // engines must not index each query string as a different page.  Prerendering also
    // forbids access to the query string.
    let pageHref = $derived(
        page.data.queryIsContent ? page.url.pathname + page.url.search : page.url.pathname,
    );

    // export const prerender = true;
</script>

<Meta title="" />

<svelte:head>
    {#if !page.error}
        <link rel="canonical" href={absoluteUrl(localizeHref(pageHref))} />
        {#each locales as locale (locale)}
            <link
                rel="alternate"
                hreflang={locale}
                href={absoluteUrl(localizeHref(pageHref, { locale }))} />
        {/each}
        <link
            rel="alternate"
            hreflang="x-default"
            href={absoluteUrl(localizeHref(pageHref, { locale: baseLocale }))} />
    {/if}
</svelte:head>

<Header menuProjects={data.menuProjects} />

<!-- scripts/build_search_index.ts reads data-search-index -->
<main
    data-pagefind-ignore={page.data.hideFromSearch ? "all" : undefined}
    data-search-index={page.data.searchIndex}>
    <!-- Unreleased posts are already reachable on the production site, so they say they're drafts -->
    {#if page.data.unreleased && !dev}
        <UnreleasedNotice of={page.data.unreleased} />
    {/if}
    {@render children?.()}
</main>

<Footer />

<NavigatingIndicator />

<div style="display:none" data-pagefind-ignore>
    <a href="/en">/en</a>
    <a href="/en/feed.xml">/en/feed.xml</a>
    {#each locales as locale}
        <a href={localizeHref(page.url.pathname, { locale })}>{locale}</a>
    {/each}
</div>

<style>
    main {
        max-width: var(--max-width);
        margin: auto;
        padding: 0 16px 0 16px;
    }
</style>
