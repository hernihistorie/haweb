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
    import InfoTip from "$src/lib/components/InfoTip.svelte";
    import IconRotateCwClock from "@lucide/svelte/icons/rotate-cw-clock";
    import IconSearch from "@lucide/svelte/icons/search";
    import Meta from "$src/lib/components/layout/Meta.svelte";
    import Tips from "$src/lib/components/Tips.svelte";
    import { getLocale, localizeHref, locales } from "$src/lib/paraglide/runtime";
    import { formatPostDate, formatRelativeTime, SITE_TIME_ZONE } from "$src/lib/datetime";
    import { czechPlural, englishPlural, loc } from "$src/lib/loc";
    import { searchIndexes, searchIndexIds, type SearchIndexId } from "$src/lib/searchIndexes";

    type Language = (typeof locales)[number];
    // The types of vite-plugin-pagefind don't have createInstance (Pagefind 1.5) or excerptEllipsis
    // (Pagefind 1.6) yet
    type PagefindModule = Pagefind & {
        createInstance: (options?: PagefindIndexOptions & { excerptEllipsis?: string }) => Pagefind;
    };

    type LoadedIndex = {
        pageCounts: Partial<Record<string, number>>;
        builtAt: Temporal.ZonedDateTime | null;
    };

    type Hit = {
        result: PagefindSearchResult;
        score: number;
        /** rankHits multiplies the score by this value, see TITLE_MATCH_BOOST */
        titleBoost: number;
        index: SearchIndexId;
        lang: Language;
    };

    type Search = { query: string; hits: Hit[] };

    const RESULTS_PER_PAGE = 20;
    const URL_UPDATE_DELAY_MS = 300;
    // A page whose own title is mostly the search, such as the page of a project, is usually the
    // result that the user wants.  rankHits multiplies its score by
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
        cs: { cs: "Čeština", en: "Czech" },
        en: { cs: "Angličtina", en: "English" },
    };

    // The user's language comes first
    const languages = [getLocale(), ...locales.filter((l) => l !== getLocale())];

    /** Null if the index failed to load or to search */
    let loadedIndexes: Partial<Record<SearchIndexId, LoadedIndex | null>> = $state.raw({});
    /** Pagefind instances, by index and language */
    const instances = new Map<string, Promise<Pagefind>>();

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
            const [entry, buildInfo] = await Promise.all([
                fetchJson(`${path}pagefind-entry.json`),
                fetchJson(`${path}build-info.json`).catch(() => null),
            ]);
            const languages = Object.entries<{ page_count: number }>(entry.languages);
            return {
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

    /** The number of pages or items in the searched languages */
    function indexSize(id: SearchIndexId, index: LoadedIndex, searchedLanguages: Language[]) {
        return indexLanguages(id, searchedLanguages).reduce(
            (sum, lang) => sum + (index.pageCounts[lang] ?? 0),
            0,
        );
    }

    /**
     * The instances of one Pagefind module share one WebAssembly module, but each language loads
     * a different WebAssembly module.  An instance for a second language thus replaces the
     * WebAssembly module of the first instance, and a search of the first instance can then crash
     * the browser tab.  To prevent this, each language loads its own copy of the Pagefind module
     * from a different URL.
     */
    async function importPagefind(id: SearchIndexId, lang: Language): Promise<PagefindModule> {
        return import(
            // WORKAROUND: we need this templating trick to stop vite from statically analyzing this import
            /* @vite-ignore */
            `${indexPath(id)}pagefind.js?lang=${lang}`
        );
    }

    function getInstance(id: SearchIndexId, lang: Language): Promise<Pagefind> {
        const key = `${id}-${lang}`;
        let instance = instances.get(key);
        if (!instance) {
            instance = importPagefind(id, lang).then((pagefind) => {
                // Pagefind picks the index language from <html lang> when creating an instance,
                // so swap it briefly to get an instance for a language other than the page's.
                // (mergeIndex can't be used instead, as it would stem queries using the primary
                // language.)
                const html = document.documentElement;
                const originalLang = html.lang;
                html.lang = lang;
                try {
                    return pagefind.createInstance({
                        basePath: indexPath(id),
                        excerptEllipsis: "…",
                    });
                } finally {
                    html.lang = originalLang;
                }
            });
            instances.set(key, instance);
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
                    const instance = await getInstance(id, lang);
                    const search = await instance.debouncedSearch(val);
                    const results = await withoutFallbackMatches(search?.results ?? [], val);
                    return results.map((result) => ({
                        result,
                        score: result.score * searchIndexes[id].scoreWeight,
                        titleBoost: 1,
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

    async function setTitleBoost(hit: Hit, terms: string[]) {
        // Only pages of the website have an own title.  The weight of the collection was
        // tuned without this boost.
        const title = (await hit.result.data()).filters.own_title?.[0];
        if (title === undefined) return;
        const words = searchTerms(title);
        const matched = words.filter((word) =>
            terms.some((term) => matchesTerm(word, term, MIN_MATCHED_TITLE_PART)),
        );
        if (words.length) {
            hit.titleBoost = 1 + (TITLE_MATCH_BOOST * matched.length) / words.length;
        }
    }

    function byScore(a: Hit, b: Hit) {
        return b.score - a.score;
    }

    /**
     * Sets the title boost of the first TITLE_BOOSTED_RESULTS hits of each index and language.
     * The first TITLE_BOOSTED_RESULTS hits of any selection of indexes and languages are among
     * these hits.  Thus, rankHits can rank any selection without more searches.
     */
    async function boostTitleMatches(hits: Hit[], val: string) {
        const terms = searchTerms(val);
        const groups = new Map<string, Hit[]>();
        for (const hit of hits) {
            const key = `${hit.index}-${hit.lang}`;
            const group = groups.get(key);
            if (group) group.push(hit);
            else groups.set(key, [hit]);
        }
        await Promise.all(
            [...groups.values()].flatMap((group) =>
                group
                    .sort(byScore)
                    .slice(0, TITLE_BOOSTED_RESULTS)
                    .map((hit) => setTitleBoost(hit, terms)),
            ),
        );
    }

    /** Searches all the indexes in all the languages, for the counts of the filters */
    async function fetchHits(val: string): Promise<Hit[]> {
        if (!val.trim()) return [];
        const searches = await Promise.all(
            searchIndexIds.map((id) => searchIndex(id, val, indexLanguages(id, languages))),
        );
        const hits = searches.flat();
        await boostTitleMatches(hits, val);
        return hits;
    }

    /** Applies the title boost to the first TITLE_BOOSTED_RESULTS hits, and sorts the hits */
    function rankHits(hits: Hit[]): Hit[] {
        const ranked = hits.toSorted(byScore).map((hit, i) => ({
            hit,
            score: i < TITLE_BOOSTED_RESULTS ? hit.score * hit.titleBoost : hit.score,
        }));
        return ranked.sort((a, b) => b.score - a.score).map(({ hit }) => hit);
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

    /** The last search that finished */
    let search = $state.raw<Search | null>(null);
    let searchCount = 0;

    // Searches again when the query changes, or when an index loads or fails
    $effect(() => {
        const query = searchValue;
        void loadedIndexes;
        const count = ++searchCount;
        fetchHits(query).then((hits) => {
            if (count === searchCount) search = { query, hits };
        });
    });

    let searchedIndexes: SearchIndexId[] = $state([...searchIndexIds]);
    let searchedLanguages: Language[] = $state([getLocale()]);
    let searchingPages = $derived(
        searchedIndexes.some((id) => searchIndexes[id].source === "pages"),
    );
    let hasQuery = $derived(searchValue.trim() !== "");
    let loading = $derived(hasQuery && search?.query !== searchValue);
    /** No search finished yet, so there are no counts, not even old ones */
    let countsPending = $derived(hasQuery && !search?.query);
    let allHits = $derived(search?.hits ?? []);

    function inSearchedLanguage(hit: Hit) {
        return indexLanguages(hit.index, searchedLanguages).includes(hit.lang);
    }

    let searchHits = $derived(
        rankHits(
            allHits.filter((hit) => searchedIndexes.includes(hit.index) && inSearchedLanguage(hit)),
        ),
    );
    let indexHitCounts = $derived(
        Object.fromEntries(
            searchIndexIds.map((id) => [
                id,
                allHits.filter((hit) => hit.index === id && inSearchedLanguage(hit)).length,
            ]),
        ) as Record<SearchIndexId, number>,
    );
    let languageHitCounts = $derived(
        Object.fromEntries(
            languages.map((lang) => [
                lang,
                allHits.filter(
                    (hit) =>
                        hit.lang === lang &&
                        searchIndexes[hit.index].source === "pages" &&
                        searchedIndexes.includes(hit.index),
                ).length,
            ]),
        ) as Record<Language, number>,
    );
    let shownCount = $derived.by(() => {
        searchHits; // Start over with every search
        return RESULTS_PER_PAGE;
    });

    const numberFormat = new Intl.NumberFormat(getLocale());

    function resultCountLabel(count: number) {
        return loc({
            cs: `${numberFormat.format(count)} ${czechPlural(count, "výsledek", "výsledky", "výsledků")}`,
            en: `${numberFormat.format(count)} ${englishPlural(count, "result", "results")}`,
        });
    }

    function indexSizeLabel(id: SearchIndexId, index: LoadedIndex) {
        const size = indexSize(id, index, searchedLanguages);
        const { cs, en } = searchIndexes[id].unit;
        return loc({
            cs: `${numberFormat.format(size)} ${czechPlural(size, cs[0], cs[1], cs[2])}`,
            en: `${numberFormat.format(size)} ${englishPlural(size, en[0], en[1])}`,
        });
    }

    function updatedTip(builtAt: Temporal.ZonedDateTime) {
        const date = formatPostDate(builtAt.toPlainDate());
        const time = builtAt.toPlainTime().toString({ smallestUnit: "minute" });
        return loc({ cs: "Aktualizováno", en: "Updated" }) + ` ${date} ${time}`;
    }

    /** For the summary of the folded filters, e.g. "Website, Collection" */
    let searchedIndexNames = $derived.by(() => {
        if (searchedIndexes.length === searchIndexIds.length) return loc({ cs: "vše", en: "all" });
        if (!searchedIndexes.length) return loc({ cs: "nic", en: "nothing" });
        return searchIndexIds
            .filter((id) => searchedIndexes.includes(id))
            .map((id) => loc(searchIndexes[id].name))
            .join(", ");
    });
    let searchedLanguageNames = $derived(
        languages
            .filter((lang) => searchedLanguages.includes(lang))
            .map((lang) => loc(languageNames[lang]))
            .join(", "),
    );
</script>

<!-- Takes the space of text that is not loaded yet -->
{#snippet placeholder(width: string)}
    <span class="placeholder" style:width aria-hidden="true"></span>
{/snippet}

{#snippet filters()}
    <fieldset class="facet">
        <legend><Loc cs="Vyhledávat v" en="Search in" /></legend>
        {#each searchIndexIds as id (id)}
            {@const index = loadedIndexes[id]}
            <div class="facet-option" class:unavailable={index === null}>
                <label>
                    <input
                        type="checkbox"
                        value={id}
                        disabled={index === null}
                        bind:group={searchedIndexes} />
                    <span class="facet-name"><Loc text={searchIndexes[id].name} /></span>
                    {#if countsPending && index !== null}
                        {@render placeholder("1.5em")}
                    {:else if hasQuery && index !== null}
                        <span class="facet-count">{numberFormat.format(indexHitCounts[id])}</span>
                    {/if}
                </label>
                {#if index}
                    <div class="facet-info">
                        {#if index.builtAt}
                            <span class="facet-updated" title={updatedTip(index.builtAt)} data-tip>
                                <IconRotateCwClock
                                    size="1em"
                                    aria-label={loc({ cs: "Aktualizováno", en: "Updated" })} />
                                {formatRelativeTime(index.builtAt.toInstant())}
                            </span>
                        {/if}
                        <span class="facet-size">{indexSizeLabel(id, index)}</span>
                    </div>
                {:else if index === null}
                    <div class="facet-info">
                        <Loc cs="momentálně nedostupné" en="currently unavailable" />
                    </div>
                {:else}
                    <div class="facet-info">
                        {@render placeholder("8em")}
                        {@render placeholder("5em")}
                    </div>
                {/if}
            </div>
        {/each}
    </fieldset>
    <fieldset class="facet" disabled={!searchingPages}>
        <legend><Loc cs="Jazyk" en="Language" /></legend>
        {#each languages as lang (lang)}
            <div class="facet-option">
                <label>
                    <input type="checkbox" value={lang} bind:group={searchedLanguages} />
                    <span class="facet-name"><Loc text={languageNames[lang]} /></span>
                    {#if countsPending}
                        {@render placeholder("1.5em")}
                    {:else if hasQuery}
                        <span class="facet-count">
                            {numberFormat.format(languageHitCounts[lang])}
                        </span>
                    {/if}
                </label>
            </div>
        {/each}
    </fieldset>
{/snippet}

<Meta title={{ cs: "Vyhledávání", en: "Search" }} />
<Tips below />

<div class="search-page">
    <h2><Loc cs="Vyhledávání" en="Search" /></h2>

    <div class="search-input">
        <IconSearch />
        <input type="text" autofocus bind:value={() => searchValue, setSearchValue} />
        <InfoTip icon="help">
            <ul>
                <li>
                    <Loc
                        cs="Celý dotaz v <code>&quot;uvozovkách&quot;</code> hledá přesnou frázi."
                        en="The whole query in <code>&quot;quotes&quot;</code> finds the exact phrase." />
                </li>
                <li>
                    <Loc
                        cs="Slova se hledají podle začátku (<code>magaz</code> najde magazín) a výsledky obsahují všechna."
                        en="Words match by their beginning (<code>magaz</code> finds magazín) and results contain all of them." />
                </li>
                <li>
                    <Loc
                        cs="Na velikosti písmen a diakritice nezáleží."
                        en="Case and diacritics don't matter." />
                </li>
                <li>
                    <Loc
                        cs="Operátory jako <code>-</code> <code>+</code> <code>*</code> <code>OR</code> nefungují."
                        en="Operators such as <code>-</code> <code>+</code> <code>*</code> <code>OR</code> don't work." />
                </li>
            </ul>
        </InfoTip>
    </div>

    <div class="search-layout" class:loading>
        <aside class="sidebar">
            {@render filters()}
        </aside>

        <details class="folded-filters">
            <summary>
                <span class="folded-what">
                    <Loc cs="Vyhledávat v:" en="Search in:" />
                    <strong>{searchedIndexNames}</strong>
                    {#if searchingPages && searchedLanguageNames}
                        · {searchedLanguageNames}
                    {/if}
                </span>
                {#if hasQuery}
                    <span class="folded-count">{resultCountLabel(searchHits.length)}</span>
                {/if}
            </summary>
            <div class="folded-body">
                {@render filters()}
            </div>
        </details>

        <div class="results">
            {#if loading && !search?.query}
                <div class="status">
                    <Loc cs="Načítání..." en="Loading..." />
                </div>
            {:else if hasQuery}
                <p class="result-count" aria-live="polite">
                    {resultCountLabel(searchHits.length)}
                </p>
            {/if}
            {#each searchHits.slice(0, shownCount) as hit (`${hit.index}-${hit.lang}-${hit.result.id}`)}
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
            {#if searchHits.length > shownCount}
                <button class="more" onclick={() => (shownCount += RESULTS_PER_PAGE)}>
                    <Loc cs="Zobrazit další" en="Show more" />
                </button>
            {/if}
        </div>
    </div>
</div>

<style>
    .search-page {
        /* The results column is about as wide as the other thin pages */
        max-width: 1100px;
        margin: auto;
    }
    .search-input {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 16px;
    }
    .search-layout {
        display: grid;
        grid-template-columns: 260px minmax(0, 1fr);
        gap: 32px;
    }
    .folded-filters {
        display: none;
    }

    .facet {
        border: none;
        margin: 0 0 1.5em;
        padding: 0;
        min-width: 0;
    }
    .facet legend {
        padding: 0;
        margin-bottom: 4px;
        font-size: 0.7em;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--color-text-muted);
    }
    .facet:disabled {
        opacity: 0.5;
    }
    .facet-option {
        padding: 4px 0;
        border-bottom: 1px solid var(--color-secondary-transparent);
    }
    .facet-option:first-of-type {
        border-top: 1px solid var(--color-secondary-transparent);
    }
    .facet-option label {
        display: flex;
        align-items: baseline;
        gap: 8px;
        cursor: pointer;
    }
    .facet:disabled label,
    .unavailable label {
        cursor: default;
    }
    .facet-option input {
        margin: 0;
        align-self: center;
    }
    .facet-name {
        flex: 1;
    }
    .facet-count,
    .facet-size {
        font-variant-numeric: tabular-nums;
    }
    .facet-count {
        white-space: nowrap;
    }
    .facet-size {
        margin-left: auto;
    }
    .facet-count {
        color: var(--color-text-muted);
    }
    label:has(input:checked) .facet-count {
        color: var(--color-text);
        font-weight: 600;
    }
    .facet-info {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 0 8px;
        white-space: nowrap;
        /* Under the name, past the checkbox */
        padding-left: calc(13px + 8px);
        font-size: 0.7em;
        line-height: 1.3;
        /* As high as a line of text, also with only placeholders in it */
        min-height: 1.3em;
        align-items: center;
        color: var(--color-text-muted);
    }
    .facet-updated {
        display: inline-flex;
        align-items: center;
        gap: 3px;
    }
    .placeholder {
        display: inline-block;
        height: 0.8em;
        border-radius: 0.4em;
        background: var(--color-secondary-transparent);
    }
    .unavailable .facet-info {
        color: var(--color-error);
    }
    .unavailable .facet-name {
        color: var(--color-text-muted);
    }
    .loading .facet-count,
    .loading .folded-count,
    .loading .result-count {
        opacity: 0.5;
    }

    .result-count {
        margin: 0 0 0.75em;
        color: var(--color-text-muted);
    }
    .status {
        font-style: italic;
    }

    @media (max-width: 900px) {
        .search-layout {
            display: block;
        }
        .sidebar {
            display: none;
        }
        .folded-filters {
            display: block;
            margin-bottom: 16px;
            border: 2px solid var(--color-primary);
        }
        .folded-filters summary {
            display: flex;
            align-items: baseline;
            gap: 8px;
            padding: 6px 10px;
            cursor: pointer;
            font-size: 0.9em;
        }
        .folded-filters[open] summary {
            border-bottom: 1px solid var(--color-secondary-transparent);
        }
        .folded-what {
            flex: 1;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .folded-what strong {
            font-weight: 600;
        }
        .folded-count {
            color: var(--color-text-muted);
            white-space: nowrap;
        }
        .folded-body {
            padding: 8px 10px 0;
        }
        .result-count {
            display: none;
        }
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
