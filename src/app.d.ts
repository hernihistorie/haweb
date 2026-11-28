// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
    /** ISO timestamp of when the site was built, see vite.config.ts */
    const __BUILD_TIME__: string;

    namespace App {
        interface PageData {
            /** Leaves the page out of the search index, see scripts/build_search_index.ts */
            hideFromSearch?: boolean;
            /** Part of a project not released yet: production builds show a notice saying so */
            unreleased?: boolean;
        }

        interface PageState {
            /** The original URL of the archived site whose browser window is maximized */
            maximizedArchive?: string;
        }
    }
}

export {};
