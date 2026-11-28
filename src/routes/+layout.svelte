<script lang="ts">
    import { locales, localizeHref } from "#lib/paraglide/runtime.js";
    import Meta from "$src/lib/components/layout/Meta.svelte";
    import Header from "$src/lib/components/layout/Header.svelte";
    import Footer from "$src/lib/components/layout/Footer.svelte";
    import "../app.css";
    import { setLocale } from "#lib/paraglide/runtime.js";
    import { page } from "$app/state";
    import { dev } from "$app/env";
    import Loc from "#lib/components/Loc.svelte";
    import Notice from "#lib/components/Notice.svelte";
    import { onMount } from "svelte";
    import { invalidate } from "$app/navigation";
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

    // export const prerender = true;
</script>

<Meta title="" />

<Header menuProjects={data.menuProjects} />

<main data-pagefind-ignore={page.data.hideFromSearch ? "all" : undefined}>
    <!-- Unreleased pages are already reachable on the production site, so they say they're drafts -->
    {#if page.data.unreleased && !dev}
        <Notice>
            <p>
                <Loc
                    cs="Pracovní verze – projekt ještě není vydaný"
                    en="Draft – the project hasn't been released yet" />
            </p>
        </Notice>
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
