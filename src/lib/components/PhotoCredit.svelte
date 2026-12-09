<script lang="ts">
    import type { Snippet } from "svelte";
    import IconCamera from "@lucide/svelte/icons/camera";
    import Loc from "$src/lib/components/Loc.svelte";

    let props: {
        children?: Snippet;
    } = $props();
</script>

<p class="photo-credit">
    <IconCamera size="1em" />
    <Loc cs="Foto" en="Photo" />:
    {@render props.children?.()}
</p>

<style>
    /* Keep the credit close to the photo directly above it */
    :global(figure:has(+ .photo-credit)) {
        margin-bottom: 0.25em;
    }

    .photo-credit {
        margin-top: 0;
    }
</style>
