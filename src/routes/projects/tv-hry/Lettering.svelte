<script lang="ts">
    import { letter } from "./lettering";

    interface Props {
        text: string;
        /** The height, which is that of the icons the lettering stands among */
        size?: string;
    }

    /** A few letters drawn like an icon of Lucide, and styled along with those */
    let { text, size = "1em" }: Props = $props();

    let lettering = $derived(letter(text));
</script>

<svg
    xmlns="http://www.w3.org/2000/svg"
    height={size}
    viewBox="0 0 {lettering.width} 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    class="lucide-icon lucide"
    style:width="calc({size} * {lettering.width / 24})"
    aria-hidden="true">
    {#each lettering.glyphs as { x, paths }, i (i)}
        <g transform="translate({x} 0)">
            {#each paths as d (d)}
                <path {d} />
            {/each}
        </g>
    {/each}
</svg>
