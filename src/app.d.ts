// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
    /** ISO timestamp of when the site was built, see vite.config.ts */
    const __BUILD_TIME__: string;

    interface Window {
        /** GoatCounter, loaded by count.js in src/app.html */
        goatcounter?: {
            count?: (vars?: {
                path?: string;
                title?: string;
                referrer?: string;
                event?: boolean;
            }) => void;
        };
    }

    namespace App {
        interface PageData {
            /** Leaves the page out of the search index, see scripts/build_search_index.ts */
            hideFromSearch?: boolean;
            /** The search index that contains the page, see src/lib/searchIndexes.ts */
            searchIndex?: import("$src/lib/searchIndexes").PageSearchIndexId;
            /** A post not released yet: production builds show a notice saying so
             * (see src/lib/components/layout/UnreleasedNotice.svelte) */
            unreleased?: import("$src/types").PostKind;
            /** The query string selects different content, so the canonical address keeps it
             * (see src/routes/+layout.svelte) */
            queryIsContent?: boolean;
        }

        interface PageState {
            /** The original URL of the archived site whose browser window is maximized */
            maximizedArchive?: string;
        }
    }
}

export {};
