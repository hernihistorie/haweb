<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import Meta from "#lib/components/layout/Meta.svelte";
    import { projectBulanci } from "../../project";
    import { loc } from "$src/lib/loc";
    import { localizeHref } from "$src/lib/paraglide/runtime";
    import IconGlobe from "@lucide/svelte/icons/globe";
    import IconMap from "@lucide/svelte/icons/map";
    import IconMic from "@lucide/svelte/icons/mic";
    import IconUser from "@lucide/svelte/icons/user";
    import IconUsers from "@lucide/svelte/icons/users";
    import BulanciMenu from "../../BulanciMenu.svelte";
    import BulanciOg from "../../BulanciOg.svelte";
    import BulanciWebLink from "../../BulanciWebLink.svelte";
    import MapList from "../../maps/MapList.svelte";
    import {
        authorHref,
        formatInlineHtml,
        mapCountLabel,
    } from "../authorList";

    const { data } = $props();
    const author = $derived(data.author);

    const ogDescription = $derived(
        author.description
            ? loc(author.description).replace(/<[^>]*>/g, "")
            : loc(
                  author.isClan
                      ? { cs: "Klan hráčů hry Bulánci", en: "A clan of Bulánci players" }
                      : {
                            cs: "Autor fanouškovského obsahu do hry Bulánci",
                            en: "Bulánci fan creator",
                        },
              ),
    );

    const ogImage = $derived(author.interview?.photo ?? author.topMaps[0]?.screenshot?.large);
</script>

<Meta title={author.name} section={projectBulanci.name} />

<BulanciOg title={author.name} type="profile" description={ogDescription} image={ogImage} />

<BulanciMenu />

<article class="author-page">
    <!-- A card like the profiles of the association's members and community -->
    <div class="thin card">
        <div class="card-header">
            <Loc cs="Autor obsahu do Bulánků" en="Bulánci content creator" />
        </div>
        <div class="header" class:with-photo={author.interview?.photo}>
            {#if author.interview?.photo}
                <img class="photo" src={author.interview.photo} alt={author.interview.name} />
            {/if}
            <div>
                <h2>
                    {author.name}
                    {#if author.isClan}<span class="kind"><Loc cs="klan" en="clan" /></span>{/if}
                </h2>
                {#if author.aliases.length}
                    <p class="aliases">
                        <Loc cs="Též" en="Also known as" />
                        {author.aliases.join(", ")}
                    </p>
                {/if}

                <dl class="meta">
                    {#if author.mapCount}
                        <dt><IconMap size="1em" /> <Loc cs="Mapy" en="Maps" /></dt>
                        <dd>
                            <a href="#maps">{loc(mapCountLabel(author.mapCount))}</a>
                        </dd>
                    {/if}

                    {#if author.webs.length}
                        <dt>
                            <IconGlobe size="1em" />
                            {#if author.webs.length > 1}<Loc cs="Weby" en="Websites" />{:else}<Loc
                                    cs="Web"
                                    en="Website" />{/if}
                        </dt>
                        <dd>
                            <ul>
                                {#each author.webs as web (web.domain)}
                                    <li><BulanciWebLink {...web} /></li>
                                {/each}
                            </ul>
                        </dd>
                    {/if}

                    {#if author.clans.length}
                        <dt>
                            <IconUsers size="1em" />
                            {#if author.clans.length > 1}<Loc cs="Klany" en="Clans" />{:else}<Loc
                                    cs="Klan"
                                    en="Clan" />{/if}
                        </dt>
                        <dd>
                            {#each author.clans as clan, i (clan)}
                                {#if i > 0},{" "}{/if}<a href={authorHref(clan)}>{clan}</a>
                            {/each}
                        </dd>
                    {/if}

                    {#if author.isClan && author.members.length}
                        <dt><IconUser size="1em" /> <Loc cs="Členové" en="Members" /></dt>
                        <dd>
                            {#each author.members as member, i (member)}
                                {#if i > 0},{" "}{/if}<a href={authorHref(member)}>{member}</a>
                            {/each}
                        </dd>
                    {/if}

                    {#if author.interview}
                        <dt><IconMic size="1em" /> <Loc cs="Rozhovor" en="Interview" /></dt>
                        <dd>
                            <a href={localizeHref("/interviews/" + author.interview.slug)}>
                                <Loc text={author.interview.title} />
                            </a>
                        </dd>
                    {/if}
                </dl>
            </div>
        </div>

        {#if author.description}
            <section class="bio-section">
                <p class="bio">{@html formatInlineHtml(loc(author.description))}</p>
            </section>
        {/if}
    </div>

    {#if data.maps.length}
        <section>
            <h3>
                <IconMap size="0.9em" />
                {#if author.isClan}
                    <Loc cs="Mapy klanu" en="Maps by the clan" />
                {:else}
                    <Loc cs="Mapy autora" en="Maps by the author" />
                {/if}
            </h3>
            <MapList maps={data.maps} authorFilter={false} />
        </section>
    {/if}
</article>

<style>
    h2 {
        margin: 0.25em 0 0.1em;
        overflow-wrap: anywhere;
    }

    /* The same border and header strip as ProfilePage's card */
    .card {
        margin-top: 1em;
        border: 4px solid var(--color-secondary);
    }

    .card-header {
        padding: 0.4em 1em;
        border-bottom: 4px solid var(--color-secondary);
        font-weight: bold;
        text-align: center;
    }

    .card .header {
        padding: 1em;
    }

    .card .bio-section {
        margin: 0;
        padding: 1em;
        border-top: 4px solid var(--color-secondary);
    }

    .bio {
        margin: 0;
    }

    .kind {
        margin-left: 0.25em;
        color: var(--color-text-muted);
        font-size: 0.6em;
        font-weight: normal;
        vertical-align: middle;
    }

    .header.with-photo {
        display: grid;
        grid-template-columns: 200px minmax(0, 1fr);
        gap: 1.5em;
        align-items: start;
    }

    .photo {
        display: block;
        width: 100%;
        border-radius: 8px;
    }

    @media (max-width: 600px) {
        .header.with-photo {
            grid-template-columns: 110px minmax(0, 1fr);
            gap: 1em;
        }
    }

    .aliases {
        margin: 0 0 1em;
        color: var(--color-text-muted);
        overflow-wrap: anywhere;
    }

    /* Overrides the global side-by-side definition list style: values go below their labels */
    .meta {
        --icon-slot: 1.4rem;
        display: block;
        margin: 1em 0 0;
    }

    .meta dt,
    .meta dd {
        width: auto;
    }

    .meta dt {
        display: grid;
        grid-template-columns: var(--icon-slot) 1fr;
        align-items: baseline;
        color: var(--color-text-muted);
        font-size: 0.85em;
        font-weight: normal;
    }

    /*
     * Icons override the global icon alignment, which doesn't suit Barlow's low-set letters.
     * Baseline-aligned, an icon's bottom sits on the baseline, so it's moved slightly below.
     */
    .meta dt :global(.lucide-icon) {
        display: block;
        position: relative;
        top: 0.15em;
        margin: 0;
    }

    .meta dd {
        margin: 0 0 0.75em;
        padding-left: var(--icon-slot);
        overflow-wrap: anywhere;
    }

    .meta ul {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    section {
        margin-top: 2em;
    }

    h3 {
        margin-bottom: 0.5em;
    }

    h3 :global(.lucide-icon) {
        margin: 0;
        vertical-align: -0.15em;
        color: var(--color-text-muted);
    }
</style>
