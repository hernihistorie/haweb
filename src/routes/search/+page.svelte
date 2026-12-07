<script lang="ts">
    import { goto } from "$app/navigation";
    import { page } from "$app/state";
    import type {
        Pagefind,
        PagefindIndexOptions,
        PagefindSearchFragment,
        PagefindSearchResult,
    } from "vite-plugin-pagefind/types";
    import { onMount } from "svelte";
    import { useDebounce } from "runed";
    import { Temporal } from "@js-temporal/polyfill";
    import Loc from "$src/lib/components/Loc.svelte";
    import Box from "$src/lib/components/Box.svelte";
    import Capsule from "$src/lib/components/Capsule.svelte";
    import IconSearch from "@lucide/svelte/icons/search";
    import Meta from "$src/lib/components/layout/Meta.svelte";
    import { getLocale, localizeHref, locales } from "$src/lib/paraglide/runtime";
    import { formatPostDate, SITE_TIME_ZONE } from "$src/lib/datetime";
    import { searchIndexes, searchIndexIds, type SearchIndexId } from "$src/lib/searchIndexes";

    type Language = (typeof locales)[number];
    // createInstance exists since Pagefind 1.5, but vite-plugin-pagefind's types don't include it yet
    type PagefindModule = Pagefind & {
        createInstance: (options?: PagefindIndexOptions) => Pagefind;
    };

    type LoadedIndex = {
        pagefind: PagefindModule;
        pageCounts: Partial<Record<string, number>>;
        builtAt: Temporal.ZonedDateTime | null;
    };

    type Hit = {
        result: PagefindSearchResult;
        score: number;
        index: SearchIndexId;
        lang: Language;
    };

    const RESULTS_PER_PAGE = 20;
    const URL_UPDATE_DELAY_MS = 300;
    // A page whose own title is mostly the search, such as the page of a project, is usually the
    // result that the user wants.  boostTitleMatches multiplies its score by
    // 1 + TITLE_MATCH_BOOST × the share of title words that match the search.  The own title of a
    // page does not include its section (see Meta), so "Hrát – Bulánci" does not match "Bulánci".
    const TITLE_MATCH_BOOST = 2;
    const TITLE_BOOSTED_RESULTS = 10;
    // The collection is in Czech.  The search page searches it even when Czech is not selected.
    const COLLECTION_LANGUAGE: Language = "cs";
    // Letters and digits, as a number alone is more likely to be a year or a model
    const CODE_QUERY = /^(?=\S*\p{L})(?=\S*\d)\S+$/u;
    // An exact code ranks high among the assets, so there's no need to load all of them
    const CODE_CHECKED_RESULTS = 5;
    const CODE_SEPARATOR = " | ";
    // How much of a search term a matched word has to start with to count as a match
    const MIN_MATCHED_PART = 0.4;
    // Like MIN_MATCHED_PART, but stricter.  With this value, "Bulánků" still matches "bulánci".
    const MIN_MATCHED_TITLE_PART = 0.7;

    const languageNames: Record<Language, { cs: string; en: string }> = {
        cs: { cs: "čeština", en: "Czech" },
        en: { cs: "angličtina", en: "English" },
    };

    // The user's language comes first
    const languages = [getLocale(), ...locales.filter((l) => l !== getLocale())];

    /** Null if the index failed to load or to search */
    let loadedIndexes: Partial<Record<SearchIndexId, LoadedIndex | null>> = $state.raw({});
    /** Pagefind instances, by index and language */
    const instances = new Map<string, Pagefind>();

    function indexPath(id: SearchIndexId) {
        return `/pagefind/${id}/`;
    }

    async function fetchJson(url: string) {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${url}: ${response.status}`);
        return response.json();
    }

    async function loadIndex(id: SearchIndexId): Promise<LoadedIndex | null> {
        const path = indexPath(id);
        try {
            const [pagefind, entry, buildInfo] = await Promise.all([
                import(
                    // WORKAROUND: we need this templating trick to stop vite from statically analyzing this import
                    /* @vite-ignore */
                    `${path}pagefind.js`
                ),
                fetchJson(`${path}pagefind-entry.json`),
                fetchJson(`${path}build-info.json`).catch(() => null),
            ]);
            const languages = Object.entries<{ page_count: number }>(entry.languages);
            return {
                pagefind,
                pageCounts: Object.fromEntries(languages.map(([lang, l]) => [lang, l.page_count])),
                builtAt: buildInfo?.builtAt
                    ? Temporal.Instant.from(buildInfo.builtAt).toZonedDateTimeISO(SITE_TIME_ZONE)
                    : null,
            };
        } catch (e) {
            console.error(`Failed to load the ${id} search index:`, e);
            return null;
        }
    }

    onMount(async () => {
        const loaded = await Promise.all(
            searchIndexIds.map(async (id) => [id, await loadIndex(id)]),
        );
        loadedIndexes = Object.fromEntries(loaded);
        // The query is kept in the URL through shallow navigation
        searchValue = (page.shallow?.url ?? page.url).searchParams.get("q") || "";
    });

    function indexLanguages(id: SearchIndexId, searchedLanguages: Language[]): Language[] {
        return searchIndexes[id].source === "pages" ? searchedLanguages : [COLLECTION_LANGUAGE];
    }

    function searchedPageCount(
        id: SearchIndexId,
        index: LoadedIndex,
        searchedLanguages: Language[],
    ) {
        return indexLanguages(id, searchedLanguages).reduce(
            (sum, lang) => sum + (index.pageCounts[lang] ?? 0),
            0,
        );
    }

    function getInstance(id: SearchIndexId, pagefind: PagefindModule, lang: Language): Pagefind {
        // Pagefind picks the index language from <html lang> when creating an instance,
        // so swap it briefly to get an instance for a language other than the page's.
        // (mergeIndex can't be used instead, as it would stem queries using the primary language.)
        const key = `${id}-${lang}`;
        let instance = instances.get(key);
        if (!instance) {
            const html = document.documentElement;
            const originalLang = html.lang;
            html.lang = lang;
            try {
                instance = pagefind.createInstance({ basePath: indexPath(id) });
                instances.set(key, instance);
            } finally {
                html.lang = originalLang;
            }
        }
        return instance;
    }

    /** Pagefind ignores case, diacritics and punctuation when matching words. */
    function normalizeWord(word: string) {
        return word
            .normalize("NFD")
            .replace(/[^\p{L}\p{N}]/gu, "")
            .toLowerCase();
    }

    function searchTerms(val: string) {
        return val.split(/\s+/).map(normalizeWord).filter(Boolean);
    }

    function matchesTerm(word: string, term: string, minMatchedPart = MIN_MATCHED_PART) {
        let commonLength = 0;
        while (commonLength < term.length && word[commonLength] === term[commonLength]) {
            commonLength++;
        }
        return commonLength >= term.length * minMatchedPart;
    }

    /**
     * When an index has no word for a search term, Pagefind falls back to the longest word
     * that the term starts with, so "Vochozka" finds every page with the word "v".  All the
     * results of that index are then like this, so it's enough to look at the first one.
     */
    async function withoutFallbackMatches(results: PagefindSearchResult[], val: string) {
        if (!results.length) return results;

        const { content, locations, meta } = await results[0].data();
        const terms = searchTerms(val);

        // Matches in metadata have no location, for the collection that means its codes
        if (!locations.length) {
            if (!meta.codes) return results;
            const codes = meta.codes.split(CODE_SEPARATOR).map(normalizeWord);
            const matched = codes.some((code) => terms.some((term) => code.startsWith(term)));
            return matched ? results : [];
        }

        const words = content.split(/\s+/);
        const matched = locations.some((location) =>
            terms.some((term) => matchesTerm(normalizeWord(words[location] ?? ""), term)),
        );
        return matched ? results : [];
    }

    async function hasCode(result: PagefindSearchResult, code: string) {
        const { meta } = await result.data();
        return meta.codes?.toLowerCase().split(CODE_SEPARATOR).includes(code.toLowerCase());
    }

    /**
     * Puts the item with the searched code first.  A user who searches for an inventory code wants
     * that item, not similar text.
     */
    async function prioritizeExactCode(hits: Hit[], val: string) {
        const code = val.trim();
        if (!CODE_QUERY.test(code)) return;
        await Promise.all(
            hits.slice(0, CODE_CHECKED_RESULTS).map(async (hit) => {
                if (await hasCode(hit.result, code)) hit.score = Number.MAX_VALUE;
            }),
        );
    }

    async function searchIndex(id: SearchIndexId, val: string, languages: Language[]) {
        const index = loadedIndexes[id];
        if (!index) return [];

        try {
            const searches = await Promise.all(
                languages.map(async (lang): Promise<Hit[]> => {
                    const search = await getInstance(id, index.pagefind, lang).debouncedSearch(val);
                    const results = await withoutFallbackMatches(search?.results ?? [], val);
                    return results.map((result) => ({
                        result,
                        score: result.score * searchIndexes[id].scoreWeight,
                        index: id,
                        lang,
                    }));
                }),
            );
            const hits = searches.flat();
            if (searchIndexes[id].source === "collection") await prioritizeExactCode(hits, val);
            return hits;
        } catch (e) {
            console.error(`Failed to search the ${id} search index:`, e);
            loadedIndexes = { ...loadedIndexes, [id]: null };
            return [];
        }
    }

    async function boostTitleMatches(hits: Hit[], val: string) {
        const terms = searchTerms(val);
        await Promise.all(
            hits.map(async (hit) => {
                // Only pages of the website have an own title.  The weight of the collection was
                // tuned without this boost.
                const title = (await hit.result.data()).filters.own_title?.[0];
                if (title === undefined) return;
                const words = searchTerms(title);
                const matched = words.filter((word) =>
                    terms.some((term) => matchesTerm(word, term, MIN_MATCHED_TITLE_PART)),
                );
                if (words.length) {
                    hit.score *= 1 + (TITLE_MATCH_BOOST * matched.length) / words.length;
                }
            }),
        );
    }

    function byScore(a: Hit, b: Hit) {
        return b.score - a.score;
    }

    async function fetchHits(
        val: string,
        searchedIndexes: SearchIndexId[],
        searchedLanguages: Language[],
    ): Promise<Hit[]> {
        const searches = await Promise.all(
            searchedIndexes.map((id) =>
                searchIndex(id, val, indexLanguages(id, searchedLanguages)),
            ),
        );
        const hits = searches.flat().sort(byScore);
        await boostTitleMatches(hits.slice(0, TITLE_BOOSTED_RESULTS), val);
        return hits.sort(byScore);
    }

    function resultHref(hit: Hit, result: PagefindSearchFragment) {
        // Pages of the website are indexed in their language, unlike the collection
        return searchIndexes[hit.index].source === "pages"
            ? result.url.replace(".html", "")
            : localizeHref(result.url);
    }

    function stripTitle(title: string) {
        return title.replace(/ - (Herní archiv|Czechoslovak Game Archive)$/, "");
    }

    let searchValue = $state("");

    // Replaces the history entry, so that going back doesn't step through every typed letter
    const updateUrl = useDebounce(() => {
        const url = new URL(location.href);
        if (searchValue) {
            url.searchParams.set("q", searchValue);
        } else {
            url.searchParams.delete("q");
        }
        goto(url, { shallow: true, replace: true, state: page.state });
    }, URL_UPDATE_DELAY_MS);

    function setSearchValue(value: string) {
        searchValue = value;
        updateUrl();
    }

    let searchedIndexes: SearchIndexId[] = $state([...searchIndexIds]);
    let searchedLanguages: Language[] = $state([getLocale()]);
    let searchingPages = $derived(
        searchedIndexes.some((id) => searchIndexes[id].source === "pages"),
    );
    let searchHits = $derived(fetchHits(searchValue, searchedIndexes, searchedLanguages));
    let shownCount = $derived.by(() => {
        searchHits; // Start over with every search
        return RESULTS_PER_PAGE;
    });
</script>

{#snippet indexUpdated(builtAt: Temporal.ZonedDateTime)}
    · <Loc cs="Index aktualizován" en="Index updated" />
    {formatPostDate(builtAt.toPlainDate())}
    {builtAt.toPlainTime().toString({ smallestUnit: "minute" })}
{/snippet}

<Meta title={{ cs: "Vyhledávání", en: "Search" }} />

<div class="thin">
    <h2><Loc cs="Vyhledávání" en="Search" /></h2>

    <div>
        <div class="search-input">
            <IconSearch />
            <input type="text" autofocus bind:value={() => searchValue, setSearchValue} />
        </div>

        <div class="search-info">
            <fieldset class="options">
                <legend><Loc cs="Vyhledávat:" en="Search in:" /></legend>
                {#each searchIndexIds as id (id)}
                    <label>
                        <input type="checkbox" value={id} bind:group={searchedIndexes} />
                        <Loc text={searchIndexes[id].option} />
                    </label>
                {/each}
            </fieldset>
            <fieldset class="options" disabled={!searchingPages}>
                <legend><Loc cs="Jazyky:" en="Languages:" /></legend>
                {#each languages as lang (lang)}
                    <label>
                        <input type="checkbox" value={lang} bind:group={searchedLanguages} />
                        <Loc text={languageNames[lang]} />
                    </label>
                {/each}
            </fieldset>
        </div>

        {#await searchHits}
            <div class="loading">
                <Loc cs="Načítání..." en="Loading..." />
            </div>
        {:then hits}
            {#each hits.slice(0, shownCount) as hit (`${hit.index}-${hit.lang}-${hit.result.id}`)}
                {#await hit.result.data() then result}
                    {@const index = searchIndexes[hit.index]}
                    {@const image = result.filters.image?.[0] ?? result.meta.image}
                    <Box>
                        <div class="result">
                            {#if image}
                                <img
                                    src={image}
                                    alt={result.meta.image_alt ?? ""}
                                    class="result-image"
                                    loading="lazy" />
                            {/if}
                            <a href={resultHref(hit, result)} class="result-link">
                                {#if index.source === "collection"}
                                    <Capsule>{result.meta.codes.split(CODE_SEPARATOR)[0]}</Capsule>
                                {/if}
                                <strong>{stripTitle(result.meta.title)}</strong>
                                {#if index.tag}
                                    <span class="result-kind"><Loc text={index.tag} /></span>
                                {/if}
                                {#if index.source === "pages" && searchedLanguages.length > 1}
                                    <span class="result-lang">{hit.lang}</span>
                                {/if}
                            </a>
                            {@html result.excerpt}
                        </div>
                    </Box>
                {/await}
            {/each}
            {#if hits.length > shownCount}
                <button class="more" onclick={() => (shownCount += RESULTS_PER_PAGE)}>
                    <Loc cs="Zobrazit další" en="Show more" />
                </button>
            {/if}
        {/await}
        <div class="index-stats">
            {#each searchIndexIds.filter((id) => searchedIndexes.includes(id)) as id (id)}
                {@const { option, counted } = searchIndexes[id]}
                {@const index = loadedIndexes[id]}
                {#if index}
                    <div>
                        <Loc text={counted} />
                        {searchedPageCount(id, index, searchedLanguages)}
                        {#if index.builtAt}
                            {@render indexUpdated(index.builtAt)}
                        {/if}
                    </div>
                {:else if index === null}
                    <div>
                        <Loc
                            cs={`Vyhledávání ${option.cs} je momentálně nedostupné.`}
                            en={`${option.en} search is currently unavailable.`} />
                    </div>
                {/if}
            {/each}
        </div>
    </div>
</div>

<style>
    .search-input {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
    }
    .search-info {
        display: flex;
        flex-direction: column;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 4px 16px;
        margin-bottom: 20px;
        font-size: 0.9em;
    }
    .options {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 12px;
        border: none;
        margin: 0;
        padding: 0;
    }
    .options legend {
        float: left;
        padding: 0;
        margin-top: 2px;
    }
    .options label {
        align-items: center;
        gap: 4px;
        cursor: pointer;
    }
    .index-stats {
        margin-top: 2em;
        opacity: 0.7;
    }
    .loading {
        margin-top: 20px;
        font-style: italic;
    }

    input[type="text"] {
        width: 100%;
    }
    input[type="text"]:focus {
        outline: none;
    }

    .result {
        display: flow-root;
    }
    .result-image {
        float: right;
        width: 96px;
        height: 96px;
        object-fit: cover;
        margin: 0 0 8px 12px;
    }

    .result-link {
        display: block;
        text-decoration: none;
        font-size: 1.2em;
        margin-bottom: 8px;
    }
    .result-link:hover strong {
        text-decoration: underline;
    }
    .result-kind {
        /* Like Capsule, which also keeps the underline of the link off it */
        display: inline-block;
        vertical-align: middle;
        margin-bottom: 3px;
        font-size: 0.7em;
        font-weight: normal;
        padding: 1px 6px;
        border: 1px solid currentColor;
        border-radius: 4px;
    }
    .result-lang {
        font-size: 0.7em;
        font-weight: normal;
        text-transform: uppercase;
        opacity: 0.6;
        vertical-align: middle;
    }
    .more {
        display: block;
        margin: 20px auto;
    }
</style>
