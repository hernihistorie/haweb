import { error, redirect } from "@sveltejs/kit";
import { dev } from "$app/env";
import { getPostsWithPagesById, allPostsById } from "$src/data/posts";
import { postHref, postKinds } from "#lib/posts.js";
import { localizeHref } from "$src/lib/paraglide/runtime";
import { isPostPublished } from "#lib/datetime.js";
import type { Post } from "$src/types";

/**
 * Page data for a post's pages: until it's published, an unlisted post is left out of the search
 * index and marked as a draft.
 */
export function postReleaseData(post: Post): App.PageData {
    const unpublished = !isPostPublished(post);
    return { hideFromSearch: unpublished, unreleased: unpublished ? post.kind : undefined };
}

/**
 * Looks up the post for a `[section]/[id]-[slug]` route, or its `subpath` subpage.
 * Requests under the wrong section or slug, e.g. an article under /news, are redirected.
 */
export function loadPost(
    params: { section: string; id: string; slug: string },
    subpath = "",
): Post {
    // Unpublished posts are only reachable in dev, unless they're unlisted
    const lookup = dev ? allPostsById : getPostsWithPagesById();
    const post = lookup[Number(params.id)];

    if (!post) {
        error(404, "Post not found");
    }

    if (params.section !== postKinds[post.kind].section || params.slug !== post.slug) {
        redirect(301, localizeHref(postHref(post) + subpath));
    }

    return post;
}
