<script lang="ts">
    import Capsule from "../Capsule.svelte";
    import CardBadge from "../CardBadge.svelte";
    import MediaCard from "../MediaCard.svelte";
    import BulletPoint from "../BulletPoint.svelte";
    import Loc from "../Loc.svelte";
    import ListVideoIcon from "@lucide/svelte/icons/list-video";
    import PlayIcon from "@lucide/svelte/icons/play";
    import VideoOffIcon from "@lucide/svelte/icons/video-off";
    import { localizeHref } from "#lib/paraglide/runtime.js";
    import { postHref, postImage, streamDuration } from "#lib/posts.js";
    import {
        formatPostDate,
        formatTotalDuration,
        formatVideoDuration,
        isPostPublished,
    } from "$src/lib/datetime";
    import { czechPlural, englishPlural } from "$src/lib/loc";
    import type { PostOfKind } from "$src/types";

    /**
     * A video thumbnail with the title below, see `MediaCard` for the layouts.
     * Playlist cards leave out what all parts of a stream have in common,
     * and large ones show the description instead.
     */
    let {
        post,
        compact = false,
        large = false,
        playlist = false,
        current = false,
    }: {
        post: PostOfKind<"video">;
        compact?: boolean;
        large?: boolean;
        playlist?: boolean;
        /** Whether this is the video being watched */
        current?: boolean;
    } = $props();

    const href = $derived(localizeHref(postHref(post)));
    const image = $derived(postImage(post));
    const event = $derived(post.talk?.event);
    const stream = $derived(post.stream);
    const video = $derived(post.video);
    const duration = $derived(video?.duration);
    // Unpublished posts are only listed in dev
    const unpublished = $derived(!isPostPublished(post));
</script>

{#snippet thumbnail()}
    {#if image}
        <img src={image} alt="" loading="lazy" decoding="async" />
    {/if}
    {#if stream}
        {@const count = stream.parts.length}
        <CardBadge>
            <ListVideoIcon size={14} />
            <Loc
                cs={`${count} ${czechPlural(count, "video", "videa", "videí")}`}
                en={`${count} ${englishPlural(count, "video", "videos")}`} />
            <BulletPoint />
            {formatTotalDuration(streamDuration(stream))}
        </CardBadge>
    {:else if video?.youtubeId}
        <!-- Playlist thumbnails are too small to have their text covered -->
        {#if !playlist}
            <span class="play"><PlayIcon fill="currentColor" /></span>
        {/if}
        {#if duration}
            <CardBadge>{formatVideoDuration(duration)}</CardBadge>
        {/if}
    {:else if image}
        <!-- e.g. a slide standing in for the recording -->
        <CardBadge>
            <VideoOffIcon size={14} />
            <Loc cs="Záznam chybí" en="Recording missing" />
        </CardBadge>
    {:else}
        <div class="missing">
            <VideoOffIcon />
            <Loc cs="Záznam chybí" en="Recording missing" />
        </div>
    {/if}
{/snippet}

{#snippet tag()}
    {#if unpublished}
        <Capsule><Loc cs="nepublikováno" en="unpublished" /></Capsule>
    {/if}
{/snippet}

{#snippet meta()}
    {#if !playlist}
        {#if stream}
            <div><Loc cs="Záznam streamu" en="Stream recording" /></div>
        {:else if event}
            <div>
                <Loc cs="Přednáška" en="Talk" />
                <BulletPoint />
                <Loc text={event.shortName ?? event.name} />
            </div>
        {/if}
        <div>
            {#if !post.author.isDefault}
                <span class="author"><Loc text={post.author.name} /></span>
            {/if}
            {#if post.date}
                <!-- Keep the bullet with the date when the line wraps -->
                <span class="date">
                    {#if !post.author.isDefault}<BulletPoint />{/if}
                    <time datetime={post.date.toString()}>{formatPostDate(post.date)}</time>
                </span>
            {/if}
        </div>
    {:else}
        <Loc text={post.description_html} />
    {/if}
{/snippet}

<MediaCard
    {href}
    title={post.title}
    {compact}
    {large}
    {current}
    {thumbnail}
    {tag}
    meta={!playlist || (large && post.description_html) ? meta : undefined} />

<style>
    img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .missing {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.3em;
        height: 100%;
        color: var(--color-text-muted);
        font-size: 0.9em;
        font-weight: bold;
    }

    .missing :global(.lucide-icon) {
        margin: 0;
    }

    .play {
        position: absolute;
        top: 50%;
        left: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 3em;
        height: 3em;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        background: var(--color-primary);
        color: var(--color-primary-contrast);
        box-shadow: 0 2px 8px rgb(0 0 0 / 0.3);
    }

    .play :global(.lucide-icon) {
        margin: 0 0 0 0.15em;
    }

    :global(.media-card.compact) .missing {
        font-size: 0.7em;
    }

    :global(.media-card.compact) .missing :global(svg) {
        width: 18px;
        height: 18px;
    }

    :global(.media-card.compact) .play {
        width: 28px;
        height: 28px;
    }

    :global(.media-card.compact) .play :global(svg) {
        width: 14px;
        height: 14px;
    }

    /* Stacked like a regular card, see MediaCard */
    @media screen and (max-width: 600px) {
        :global(.media-card.compact.large) .play {
            width: 3em;
            height: 3em;
        }

        :global(.media-card.compact.large) .play :global(svg) {
            width: 24px;
            height: 24px;
        }
    }

    .author {
        font-weight: bold;
    }

    .date {
        white-space: nowrap;
    }
</style>
