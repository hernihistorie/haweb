import { afterNavigate, goto } from "$app/navigation";
import { page } from "$app/state";
import { onMount } from "svelte";
import { useDebounce } from "runed";
import { searchTerms } from "./search";
import type { Sort, SortSpec } from "./sort";

/** Sets or removes (when empty) URL search params of the current page, keeping the others */
export function setUrlParams(
    changes: Record<string, string | null>,
    { replace = false }: { replace?: boolean } = {},
): void {
    const url = new URL(page.url.href);
    for (const [key, value] of Object.entries(changes)) {
        if (value) {
            url.searchParams.set(key, value);
        } else {
            url.searchParams.delete(key);
        }
    }
    goto(url, { replace, reset: false, state: page.state });
}

/**
 * The state of a list's search, filters, sort, view and page, kept in the URL so that it can be
 * linked to and goes back with the back button. Create it while initializing a component.
 */
export class ListParams {
    #mounted = $state(false);

    /**
     * The URL params. The pages are prerendered without any query, so the URL is only read once
     * mounted, so that hydration matches the prerendered HTML.
     */
    readonly params = $derived(this.#mounted ? page.url.searchParams : new URLSearchParams());

    /**
     * The search (`q`). It's kept locally so that typing isn't disrupted by URL updates, and it's
     * synced from the URL when navigating, e.g. with the back button.
     */
    query = $state("");

    /** The words of the search, normalized */
    readonly terms = $derived(searchTerms(this.query));

    /** Puts the search in the URL; call on every input */
    readonly updateQuery = useDebounce(
        () => this.set({ q: this.query.trim() }, { replace: true }),
        300,
    );

    constructor() {
        onMount(() => {
            this.#mounted = true;
        });
        afterNavigate((navigation) => {
            if (navigation.type !== "goto") {
                this.query = page.url.searchParams.get("q") ?? "";
            }
        });
    }

    get mounted(): boolean {
        return this.#mounted;
    }

    /** A URL param, or "" when missing */
    get(name: string): string {
        return this.params.get(name) ?? "";
    }

    /** Sets URL params, such as filters, going back to the first page */
    set(changes: Record<string, string | null>, options?: { replace?: boolean }): void {
        setUrlParams({ ...changes, page: null }, options);
    }

    sort<K extends string>(spec: SortSpec<K>): Sort<K> {
        return spec.parse(this.params.get("sort"));
    }

    setSort<K extends string>(spec: SortSpec<K>, sort: Sort<K>): void {
        const value = spec.format(sort);
        this.set({ sort: value === spec.format(spec.default) ? null : value });
    }

    /** The view in the URL if it's one of `views`, or else the default */
    view<V extends string>(views: readonly V[], defaultView: V = views[0]): V {
        return views.find((view) => view === this.params.get("view")) ?? defaultView;
    }

    setView<V extends string>(view: V, defaultView: V): void {
        setUrlParams({ view: view === defaultView ? null : view });
    }

    /** The current page, 1-based, of a paginated list */
    page(pageCount: number): number {
        // While the search is being typed, the page param is about to be reset
        if (this.query.trim() !== this.get("q")) return 1;
        const urlPage = Math.max(1, parseInt(this.get("page"), 10) || 1);
        return Math.min(urlPage, pageCount);
    }

    setPage(pageNum: number): void {
        setUrlParams({ page: pageNum > 1 ? String(pageNum) : null });
    }
}
