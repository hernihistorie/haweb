<script lang="ts">
    import CardBadge from "../CardBadge.svelte";
    import MediaCard from "../MediaCard.svelte";
    import BulletPoint from "../BulletPoint.svelte";
    import Loc from "../Loc.svelte";
    import FileTextIcon from "@lucide/svelte/icons/file-text";
    import { getLocale } from "#lib/paraglide/runtime.js";
    import { czechPlural, englishPlural } from "$src/lib/loc";
    import { placeholderStyle } from "$src/lib/placeholder";
    import { publicationKinds } from "$src/lib/publications";
    import type { Publication } from "$src/types";

    /**
     * A link to a publication, with its first page as the thumbnail.
     * Laid out like a video, see `MediaCard` for the layouts.
     */
    let {
        publication,
        compact = false,
        large = false,
    }: {
        publication: Publication;
        compact?: boolean;
        large?: boolean;
    } = $props();

    const pages = $derived(publication.pages);
    const language = $derived(publication.language);
</script>

{#snippet thumbnail()}
    <!-- The whole page, as a sheet of paper -->
    <div class="sheet" style:aspect-ratio={publication.cover.img.w / publication.cover.img.h}>
        <enhanced:img
            src={publication.cover}
            sizes="(max-width: 600px) 34vw, 120px"
            alt=""
            style={placeholderStyle(publication.cover)}
            loading="lazy"
            decoding="async" />
    </div>
    <CardBadge>
        <FileTextIcon size={14} />
        PDF
        {#if pages}
            <BulletPoint />
            <Loc
                cs={`${pages} ${czechPlural(pages, "strana", "strany", "stran")}`}
                en={`${pages} ${englishPlural(pages, "page", "pages")}`} />
        {/if}
    </CardBadge>
{/snippet}

{#snippet meta()}
    <div>
        <Loc text={publicationKinds[publication.kind]} />
        {#if publication.institution}
            <BulletPoint />
            <Loc text={publication.institution} />
        {/if}
    </div>
    <div>
        <span class="author">
            {#each publication.authors as author, i (author.slug)}
                {#if i > 0},
                {/if}<Loc text={author.name} />
            {/each}
        </span>
        <!-- Keep the bullet with the year when the line wraps -->
        <span class="date">
            <BulletPoint />
            <time datetime={publication.date.toString()}>{publication.date.year}</time>
        </span>
        {#if language.code !== getLocale()}
            <span class="language">
                <BulletPoint />
                <Loc cs="" en="in " /><Loc text={language.name} />
            </span>
        {/if}
    </div>
{/snippet}

<MediaCard
    href={publication.url}
    title={publication.title}
    {compact}
    {large}
    fullTitle
    {thumbnail}
    {meta} />

<style>
    .sheet {
        position: absolute;
        top: 8%;
        left: 50%;
        height: 84%;
        transform: translateX(-50%);
        background-color: white;
        box-shadow: 0 1px 6px rgb(0 0 0 / 0.35);
    }

    /* enhanced:img sets width/height attributes */
    .sheet :global(img) {
        display: block;
        width: 100%;
        height: 100%;
    }

    .author {
        font-weight: bold;
    }

    .date,
    .language {
        white-space: nowrap;
    }
</style>
