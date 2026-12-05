<script lang="ts">
    import Loc from "#lib/components/Loc.svelte";
    import Notice from "#lib/components/Notice.svelte";
    import type { LocalizedString, PostKind } from "$src/types";

    /** Says a page is a draft of a post which isn't released yet */
    let { of }: { of: PostKind } = $props();

    const TEXTS: Record<PostKind, LocalizedString> = {
        article: {
            cs: "Pracovní verze – článek ještě není vydaný",
            en: "Draft – the article hasn't been published yet",
        },
        news: {
            cs: "Pracovní verze – novinka ještě není vydaná",
            en: "Draft – the news post hasn't been published yet",
        },
        video: {
            cs: "Pracovní verze – video ještě není vydané",
            en: "Draft – the video hasn't been published yet",
        },
    };
</script>

<Notice>
    <p><Loc text={TEXTS[of]} /></p>
</Notice>
