<script lang="ts">
    import { localizeHref } from "#lib/paraglide/runtime.js";
    import { postHref, postKinds } from "$src/lib/posts";
    import type { Post, PostKind } from "$src/types";
    import AdjacentNav, { type AdjacentLink } from "../AdjacentNav.svelte";

    type PostLink = Pick<Post, "id" | "slug" | "kind" | "title">;

    let { kind, newer, older }: { kind: PostKind; newer?: PostLink; older?: PostLink } = $props();

    const link = (post: PostLink | undefined): AdjacentLink | undefined =>
        post && { href: localizeHref(postHref(post)), title: post.title };
</script>

<AdjacentNav
    previous={link(older)}
    next={link(newer)}
    previousLabel={postKinds[kind].olderTitle}
    nextLabel={postKinds[kind].newerTitle} />
