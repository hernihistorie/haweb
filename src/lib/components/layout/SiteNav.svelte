<script lang="ts">
    import { slide } from "svelte/transition";
    import { MediaQuery } from "svelte/reactivity";
    import { beforeNavigate } from "$app/navigation";
    import Loc from "#lib/components/Loc.svelte";
    import BoldStable from "#lib/components/BoldStable.svelte";
    import WipBadge from "#lib/components/project/WipBadge.svelte";
    import { localizeHref } from "#lib/paraglide/runtime.js";
    import { loc } from "#lib/loc.js";
    import { pathnameMatches, pathnameStartswith } from "#lib/util.js";
    import BurgerButton from "./BurgerButton.svelte";
    import LanguageSwitcher from "./LanguageSwitcher.svelte";
    import SearchLink from "./SearchLink.svelte";
    import SocialMediaLinks from "./SocialMediaLinks/SocialMediaLinks.svelte";
    import ThemeToggle from "./ThemeToggle.svelte";
    import type { LocalizedString, Project } from "$src/types";

    /**
     * The main menu of the site.  On wide screens, it is in the header.  On narrow screens,
     * it is a drawer that the burger button opens.  Both use the same markup.
     */

    type MenuItem = {
        url: string;
        name: LocalizedString;
        submenu?: MenuItem[];
        /** Other pages, not in the submenu, where the item is active */
        alsoActive?: string[];
        /** Marked as WIP, for unreleased projects listed in dev */
        wip?: boolean;
        /** On medium screens, the next item starts a new row */
        rowBreakAfter?: boolean;
    };

    interface Props {
        /** Projects in the projects submenu */
        menuProjects: (Pick<Project, "name" | "url"> & { wip: boolean })[];
    }

    let { menuProjects }: Props = $props();

    let menuItems: MenuItem[] = $derived([
        {
            url: "/about",
            name: { cs: "O nás", en: "About us" },
            submenu: [
                { url: "/about", name: { cs: "<b>O nás</b>", en: "<b>About us</b>" } },
                { url: "/contact", name: { cs: "Kontakty", en: "Contacts" } },
                { url: "/support", name: { cs: "Podpořte nás", en: "Support us" } },
            ],
        },
        { url: "/news", name: { cs: "Novinky", en: "News" } },
        { url: "/articles", name: { cs: "Články", en: "Articles" }, alsoActive: ["/videos"] },
        {
            url: "/projects",
            name: { cs: "Projekty", en: "Projects" },
            rowBreakAfter: true,
            submenu: [
                {
                    url: "/projects",
                    name: { cs: "<b>Naše projekty</b>", en: "<b>Our projects</b>" },
                },
                ...menuProjects.map(({ name, url = "", wip }) => ({ name, url, wip })),
            ],
        },
        { url: "/inventory/", name: { cs: "Sbírka", en: "Collection" } },
        { url: "/interviews", name: { cs: "Rozhovory", en: "Interviews" } },
        { url: "/magazines", name: { cs: "Časopisy", en: "Magazines" } },
    ]);

    const PANEL_ID = "site-nav-panel";

    // Keep the value the same as the breakpoint in the styles below
    const narrow = new MediaQuery("max-width: 850px", false);

    let drawerOpen = $state(false);
    /**
     * True while the drawer opens or closes.  The drawer slides only then, so that it does not
     * move when the window becomes narrow.
     */
    let sliding = $state(false);
    /** The index of the menu item with an open submenu */
    let expandedIndex: number | null = $state(null);

    let panel: HTMLElement | undefined = $state();
    let burger: HTMLButtonElement | undefined = $state();

    function href(url: string): string {
        return url.startsWith("/") ? localizeHref(url) : url;
    }

    // A menu item is active on its own page and on any of its submenu pages
    function isActive(menuItem: MenuItem): boolean {
        return [
            menuItem.url,
            ...(menuItem.submenu ?? []).map((item) => item.url),
            ...(menuItem.alsoActive ?? []),
        ].some((url) => url.startsWith("/") && pathnameStartswith(url));
    }

    function isCurrentPage(url: string): boolean {
        return url.startsWith("/") && pathnameMatches(url);
    }

    function submenuId(index: number): string {
        return `site-nav-submenu-${index}`;
    }

    function toggleSubmenu(index: number) {
        expandedIndex = expandedIndex === index ? null : index;
    }

    function setDrawerOpen(open: boolean) {
        if (open === drawerOpen) return;
        sliding = narrow.current;
        drawerOpen = open;
    }

    function onPanelTransitionEnd(event: TransitionEvent) {
        if (event.target === panel && event.propertyName === "transform") sliding = false;
    }

    function closeAll() {
        expandedIndex = null;
        setDrawerOpen(false);
    }

    /** Moves a dropdown to the left if it goes past the right edge of the window */
    function keepInViewport(dropdown: HTMLElement) {
        if (narrow.current) return;
        const margin = 16;
        const overflow =
            dropdown.getBoundingClientRect().right -
            (document.documentElement.clientWidth - margin);
        if (overflow > 0) dropdown.style.translate = `${-overflow}px 0`;
    }

    function onWindowClick(event: MouseEvent) {
        const target = event.target as Node;
        if (panel?.contains(target) || burger?.contains(target)) return;
        closeAll();
    }

    function onWindowKeydown(event: KeyboardEvent) {
        if (event.key === "Escape") {
            if (narrow.current && drawerOpen) {
                closeAll();
                burger?.focus();
            } else if (!narrow.current && expandedIndex !== null) {
                const toggle = panel?.querySelector<HTMLElement>(
                    `[aria-controls="${submenuId(expandedIndex)}"]`,
                );
                expandedIndex = null;
                toggle?.focus();
            }
        } else if (event.key === "Tab" && narrow.current && drawerOpen) {
            keepFocusInDrawer(event);
        }
    }

    // While the drawer is open, Tab moves only between the burger button and the drawer
    function keepFocusInDrawer(event: KeyboardEvent) {
        if (!burger || !panel) return;
        const focusable = [burger, ...panel.querySelectorAll<HTMLElement>("a[href], button")];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    // The page behind the open drawer does not scroll
    $effect(() => {
        if (!(drawerOpen && narrow.current)) return;
        const root = document.documentElement;
        root.style.overflow = "hidden";
        return () => {
            root.style.overflow = "";
        };
    });

    beforeNavigate(({ shallow, type }) => {
        if (shallow && type === "goto") return;
        closeAll();
    });
</script>

<svelte:window onclick={onWindowClick} onkeydown={onWindowKeydown} />

<nav class="site-nav" class:sliding aria-label={loc({ cs: "Hlavní menu", en: "Main menu" })}>
    <div class="burger">
        <BurgerButton
            bind:open={() => drawerOpen, setDrawerOpen}
            bind:element={burger}
            controls={PANEL_ID} />
    </div>
    <div class="scrim" class:open={drawerOpen}></div>
    <div
        class="panel"
        class:open={drawerOpen}
        id={PANEL_ID}
        bind:this={panel}
        ontransitionend={onPanelTransitionEnd}
        ontransitioncancel={onPanelTransitionEnd}>
        <ul class="tools">
            <li><SearchLink /></li>
            <li><ThemeToggle /></li>
            <li><LanguageSwitcher /></li>
        </ul>
        <ul class="links">
            {#each menuItems as menuItem, i (menuItem.url)}
                <li>
                    {#if menuItem.submenu}
                        <button
                            class="link"
                            class:active={isActive(menuItem)}
                            aria-expanded={expandedIndex === i}
                            aria-controls={submenuId(i)}
                            onclick={() => toggleSubmenu(i)}>
                            <BoldStable>
                                <Loc text={menuItem.name} /><span aria-hidden="true"
                                    >{expandedIndex === i ? " \u00a0▴" : " \u00a0▾"}</span>
                            </BoldStable>
                        </button>
                        {#if expandedIndex === i}
                            <ul
                                class="dropdown"
                                id={submenuId(i)}
                                transition:slide
                                {@attach keepInViewport}>
                                {#each menuItem.submenu as subMenuItem (subMenuItem.url)}
                                    <li>
                                        <a
                                            href={href(subMenuItem.url)}
                                            aria-current={isCurrentPage(subMenuItem.url)
                                                ? "page"
                                                : undefined}
                                            onclick={closeAll}>
                                            <Loc
                                                text={subMenuItem.name} />{#if subMenuItem.wip}<WipBadge />{/if}
                                        </a>
                                    </li>
                                {/each}
                            </ul>
                        {/if}
                    {:else}
                        <a
                            href={href(menuItem.url)}
                            class:active={isActive(menuItem)}
                            aria-current={isCurrentPage(menuItem.url) ? "page" : undefined}
                            onclick={closeAll}>
                            <BoldStable><Loc text={menuItem.name} /></BoldStable>
                        </a>
                    {/if}
                </li>
                {#if menuItem.rowBreakAfter}
                    <li class="row-break" aria-hidden="true"></li>
                {/if}
            {/each}
        </ul>
        <div class="social">
            <SocialMediaLinks />
        </div>
    </div>
</nav>

<style>
    .site-nav {
        margin: auto 0;
    }

    /* Wide screens: the menu is in the header */

    .burger,
    .scrim {
        display: none;
    }

    .panel {
        display: grid;
        grid-template-columns: 1fr auto;
        grid-template-areas:
            "social tools"
            "links links";
    }

    .social {
        grid-area: social;
        justify-self: end;
        padding: 0.4em 27px 0 0;
        position: relative;
        top: -32px;
    }

    .tools {
        grid-area: tools;
        margin: 0 1px 0 0;
        position: relative;
        top: -32px;
    }

    .links {
        grid-area: links;
        margin: 0;
    }

    .links > li:last-child {
        padding-right: 0;
    }

    ul {
        padding: 0;
        list-style: none;
        display: flex;
        justify-content: end;
        flex-wrap: wrap;
    }

    li {
        padding: 0 27px;
        border-left: 1px solid var(--color-secondary);
    }

    .links > li:first-child {
        border-left: none;
    }

    .tools li:last-child {
        padding-right: 0;
    }

    .active {
        font-weight: bold;
    }

    .dropdown {
        flex-direction: column;
        position: absolute;
        padding: 0;
        flex-wrap: nowrap;
        margin: 4px 0 0 -12px;
        background-color: var(--color-surface);
        border: 1px solid var(--color-secondary);
        z-index: 50;
    }

    .dropdown li {
        padding: 0;
        margin: 8px 16px 8px 12px;
        border: 0;
    }

    a,
    button {
        color: inherit;
        text-transform: uppercase;
        text-decoration: none;
        white-space: nowrap;
        user-select: none;
        border: none;
        font-size: inherit;
        padding: 0;
        margin: 0;
        font-weight: normal;
        font-family: "Barlow", sans-serif;
    }

    a:hover,
    button:hover {
        text-decoration: underline;
    }

    .row-break {
        display: none;
    }

    @media screen and (max-width: 1300px) {
        .links > li {
            padding: 0 20px;
        }
    }

    @media screen and (max-width: 1200px) {
        .links > li {
            padding: 0 10px;
        }
    }

    @media screen and (min-width: 850px) and (max-width: 1100px) {
        .links > li {
            padding: 0 20px;
            margin-top: 8px;
            margin-bottom: 8px;
        }
        .links > .row-break + li {
            border-left: none;
        }
        .links > li:has(+ .row-break) {
            padding-right: 0;
        }
        .links > .row-break {
            display: block;
            flex-basis: 100%;
            height: 0;
            margin: 0;
            padding: 0;
            border: none;
        }
    }

    /* Narrow screens: the menu is a drawer */

    @media screen and (max-width: 850px) {
        .burger {
            display: block;
            position: relative;
            z-index: 15;
        }

        .scrim {
            display: block;
            position: fixed;
            inset: 0;
            z-index: 9;
            background: rgb(0 0 0 / 0.35);
            opacity: 0;
            visibility: hidden;
        }

        .scrim.open {
            opacity: 1;
            visibility: visible;
        }

        .panel {
            display: flex;
            flex-direction: column;
            position: fixed;
            top: 0;
            right: 0;
            z-index: 10;
            box-sizing: border-box;
            width: 300px;
            max-width: 100%;
            height: 100dvh;
            overflow-y: auto;
            padding: 50px 25px 25px;
            background-color: var(--color-surface);
            border-left: 1px solid var(--color-secondary);
            /* A closed drawer is hidden, so that Tab does not move into it */
            visibility: hidden;
            transform: translateX(100%);
        }

        .panel.open {
            visibility: visible;
            transform: none;
        }

        @media (prefers-reduced-motion: no-preference) {
            .sliding .panel {
                transition:
                    transform 0.4s ease-in-out,
                    visibility 0s 0.4s;
            }

            .sliding .panel.open {
                transition: transform 0.4s ease-in-out;
            }

            .sliding .scrim {
                transition:
                    opacity 0.4s ease-in-out,
                    visibility 0s 0.4s;
            }

            .sliding .scrim.open {
                transition: opacity 0.4s ease-in-out;
            }
        }

        .tools {
            top: 0;
            margin: 0;
            padding-bottom: 32px;
            justify-content: start;
            align-items: center;
            gap: 16px;
        }

        .tools li {
            padding: 0;
            border: none;
        }

        .links {
            flex-direction: column;
            flex-wrap: nowrap;
            margin: 0;
        }

        .links > li {
            padding: 0 0 32px;
            border: none;
        }

        .links > li > a,
        .links > li > button {
            white-space: normal;
            font-size: 120%;
            text-align: left;
        }

        .links > li > .active {
            color: var(--color-primary);
        }

        .dropdown {
            position: static;
            margin: 16px 0 0;
            padding-left: 16px;
            background: none;
            border: none;
            border-left: 2px solid var(--color-secondary);
        }

        .dropdown li {
            margin: 0 0 12px;
        }

        .dropdown a {
            white-space: normal;
        }

        .social {
            top: 0;
            margin-top: auto;
            padding: 0;
            justify-self: start;
        }
    }
</style>
