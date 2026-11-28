import adapter from "@sveltejs/adapter-node";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import { enhancedImages } from "@sveltejs/enhanced-img";
import { sveltekit } from "@sveltejs/kit/vite";
import { pagefindBuild } from "vite-plugin-pagefind";
import { defineConfig } from "vite";
import { imagePlaceholder } from "./src/lib/vite/imagePlaceholder.ts";
import { odsSheet } from "./src/lib/vite/odsSheet.ts";
import { slideText } from "./src/lib/vite/slideText.ts";

export default defineConfig({
    define: {
        // Lets prerendered pages and the browser agree on what was released when they were built
        __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    },
    plugins: [
        imagePlaceholder(),
        enhancedImages(),
        slideText(),
        odsSheet(),
        sveltekit({
            // Consult https://kit.svelte.dev/docs/integrations#preprocessors
            // for more information about preprocessors
            preprocess: vitePreprocess(),
            adapter: adapter({ out: "build", precompress: false }),
            alias: { $src: "./src" },
            prerender: {
                // Many pages wait on our APIs, so render several at a time (the default is 1)
                concurrency: 8,
                handleMissingId: "warn",
                handleHttpError: "warn",
            },
        }),

        paraglideVitePlugin({
            project: "./project.inlang",
            outdir: "./src/lib/paraglide",
            strategy: ["url", "cookie", "baseLocale"],
            urlPatterns: [
                {
                    pattern: "/:path(.*)?",
                    localized: [
                        ["en", "/en/:path(.*)?"],
                        ["cs", "/:path(.*)?"],
                    ],
                },
            ],
        }),
        pagefindBuild({}),
    ],
    server: {
        proxy: {
            // The Bulánci web player isn't part of the website: in production nginx serves it
            // at /play/bulanci/. In development, run `npm run serve` in the player
            // (hernihistorie/bulanci, player/), so that it loads maps from the dev server
            // like it does on the website.
            "/play/bulanci/": {
                target: process.env.BULANCI_PLAYER_URL ?? "http://localhost:8080",
                rewrite: (path) => path.replace(/^\/play\/bulanci/, ""),
            },
        },
    },
});
