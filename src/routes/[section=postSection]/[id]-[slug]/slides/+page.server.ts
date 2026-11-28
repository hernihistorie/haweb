import { error } from "@sveltejs/kit";
import { getPostsWithPages } from "$src/data/posts";
import { hasSlidesViewer, postKinds } from "#lib/posts.js";
import { loadPost, postReleaseData } from "#lib/server/posts.js";
import { loadSlideText } from "#lib/server/slides.js";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const prerender = "auto";

export const entries: EntryGenerator = () => {
    return getPostsWithPages("video")
        .filter((post) => hasSlidesViewer(post.talk))
        .map((post) => ({
            section: postKinds[post.kind].section,
            id: String(post.id),
            slug: post.slug,
        }));
};

export const load: PageServerLoad = async ({ params }) => {
    const post = loadPost(params, "/slides");

    if (post.kind !== "video" || !post.talk?.slides || !hasSlidesViewer(post.talk)) {
        error(404, "This post has no slides");
    }

    return { ...postReleaseData(post), post, slides: post.talk.slides, slideText: await loadSlideText(post) };
};
